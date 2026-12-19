// Migration 0002: EXJET marketplace and EXPAY.
//
// Conventions
// - Money is always an integer number of minor units (bigint) with an explicit
//   ISO 4217 currency code next to it. No floats, no currency-less amounts.
// - Reference records carry provenance: source, source_id, verification_status,
//   last_checked_at and import_batch_id. Changes are kept in change_history.
// - Private operational data (tails, serials, manifests, payout details) lives
//   in tables that public queries never select from.
// - Statuses that the spec asks to keep separate (quote, signature, booking,
//   payment) are separate columns with their own check constraints.
export const MARKETPLACE_SQL = `
-- Roles: traveler (client), EXJET ops staff, finance, supplier users.
alter table users drop constraint if exists users_role_check;
alter table users add constraint users_role_check check (role in ('client','admin','ops','finance','supplier'));

-- Legacy outbox: outside production, mail to anyone but safe test recipients
-- is recorded as blocked_staging and never sent.
alter table outbox drop constraint if exists outbox_status_check;
alter table outbox add constraint outbox_status_check check (status in ('queued','sent','not_configured','failed','blocked_staging'));

create table if not exists import_batches (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  file_name text,
  sha256 text not null,
  source text not null,
  dry_run boolean not null,
  status text not null default 'previewed' check (status in ('previewed','applied','failed')),
  counts jsonb not null default '{}',
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists import_rows (
  id bigserial primary key,
  batch_id uuid not null references import_batches(id) on delete cascade,
  row_no int not null,
  outcome text not null check (outcome in ('insert','update','unchanged','duplicate_in_file','rejected')),
  entity_id uuid,
  dedupe_key text,
  errors jsonb not null default '[]',
  data jsonb not null default '{}'
);
create index if not exists import_rows_batch_idx on import_rows(batch_id);

create table if not exists change_history (
  id bigserial primary key,
  entity text not null,
  entity_id uuid not null,
  field text not null,
  old_value jsonb,
  new_value jsonb,
  source text,
  batch_id uuid references import_batches(id) on delete set null,
  actor_user_id uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists change_history_entity_idx on change_history(entity, entity_id);

create table if not exists audit_log (
  id bigserial primary key,
  actor_user_id uuid references users(id) on delete set null,
  actor_role text,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists audit_entity_idx on audit_log(entity, entity_id);

-- Airports ---------------------------------------------------------------
create table if not exists mkt_airports (
  id uuid primary key default gen_random_uuid(),
  icao text unique,
  iata text,
  local_code text,
  name text not null,
  city text not null,
  region text,
  country text not null,
  aliases jsonb not null default '[]',
  lat double precision not null,
  lon double precision not null,
  tz text not null,
  runways jsonb not null default '[]',
  restrictions jsonb not null default '[]',
  source text not null default 'staging_seed',
  source_id text,
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','rejected','stale')),
  last_checked_at timestamptz,
  import_batch_id uuid references import_batches(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mkt_airports_iata_idx on mkt_airports(iata);

create table if not exists fbos (
  id uuid primary key default gen_random_uuid(),
  airport_id uuid not null references mkt_airports(id) on delete cascade,
  name text not null,
  address text,
  lat double precision,
  lon double precision,
  hours text,
  phone text,
  email text,
  services jsonb not null default '[]',
  pickup_instructions text,
  fictional boolean not null default false,
  source text not null default 'staging_seed',
  source_id text,
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','rejected','stale')),
  last_checked_at timestamptz,
  import_batch_id uuid references import_batches(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists fbos_airport_name_uidx on fbos(airport_id, lower(name));

-- Suppliers and traveler organizations ------------------------------------
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('operator','broker','chauffeur','traveler_org')),
  legal_name text not null,
  trade_name text,
  jurisdiction_country text,
  jurisdiction_region text,
  registration_number text,
  status text not null default 'invited' check (status in ('invited','pending_verification','verified','suspended')),
  approved_for_rfq boolean not null default false,
  approved_at timestamptz,
  approved_by uuid references users(id) on delete set null,
  areas_served jsonb not null default '[]',
  fictional boolean not null default false,
  source text not null default 'staging_seed',
  source_id text,
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','rejected','stale')),
  last_checked_at timestamptz,
  import_batch_id uuid references import_batches(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists organizations_legal_uidx on organizations(kind, lower(legal_name), coalesce(jurisdiction_country,''));

-- Charter authority is recorded explicitly. It is never inferred from an
-- aircraft registration or a fleet list.
create table if not exists operator_certificates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  authority text not null,
  country text not null,
  certificate_number text not null,
  scope jsonb not null default '[]',
  valid_until date,
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','rejected','stale')),
  verified_by uuid references users(id) on delete set null,
  verified_at timestamptz,
  evidence_note text,
  source text not null default 'staging_seed',
  last_checked_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists operator_cert_uidx on operator_certificates(country, authority, certificate_number);

create table if not exists org_bases (
  org_id uuid not null references organizations(id) on delete cascade,
  airport_id uuid not null references mkt_airports(id) on delete cascade,
  primary key (org_id, airport_id)
);

create table if not exists org_contacts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  purpose text not null check (purpose in ('quoting','dispatch','finance','general')),
  name text not null,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists org_members (
  org_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  role text not null check (role in ('owner','admin','agent','approver','dispatcher','finance','member')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create table if not exists org_invites (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  email text not null,
  role text not null,
  token_hash text not null,
  invited_by uuid references users(id) on delete set null,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- Aircraft -------------------------------------------------------------
create table if not exists aircraft_models (
  id uuid primary key default gen_random_uuid(),
  manufacturer text not null,
  model text not null,
  category text not null,
  typical_seats int,
  max_seats int,
  luggage_cuft int,
  range_nm int,
  cruise_kts int,
  images jsonb not null default '[]',
  floor_plan text,
  source text not null default 'staging_seed',
  verification_status text not null default 'unverified',
  created_at timestamptz not null default now()
);
create unique index if not exists aircraft_models_uidx on aircraft_models(lower(manufacturer), lower(model));

-- Individual aircraft are private operational records. Matching is by
-- manufacturer, model and serial number, never by registration alone.
create table if not exists aircraft_units (
  id uuid primary key default gen_random_uuid(),
  model_id uuid not null references aircraft_models(id),
  serial_number text,
  current_registration text,
  year int,
  seats int,
  luggage_cuft int,
  amenities jsonb not null default '[]',
  photos jsonb not null default '[]',
  floor_plan text,
  operator_org_id uuid references organizations(id) on delete set null,
  marketplace_status text not null default 'pending' check (marketplace_status in ('pending','approved','rejected')),
  approval_requirements jsonb not null default '[]',
  fictional boolean not null default false,
  source text not null default 'staging_seed',
  source_id text,
  verification_status text not null default 'unverified' check (verification_status in ('unverified','verified','rejected','stale')),
  last_checked_at timestamptz,
  import_batch_id uuid references import_batches(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists aircraft_units_serial_uidx on aircraft_units(model_id, serial_number) where serial_number is not null;

create table if not exists aircraft_registrations (
  id uuid primary key default gen_random_uuid(),
  aircraft_id uuid not null references aircraft_units(id) on delete cascade,
  registration text not null,
  country text,
  valid_from date,
  valid_to date
);

create table if not exists aircraft_operator_history (
  id uuid primary key default gen_random_uuid(),
  aircraft_id uuid not null references aircraft_units(id) on delete cascade,
  org_id uuid not null references organizations(id) on delete cascade,
  valid_from date,
  valid_to date
);

-- Chauffeur partners ----------------------------------------------------
create table if not exists chauffeur_markets (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  market text not null,
  country text not null,
  airport_ids jsonb not null default '[]',
  fbo_ids jsonb not null default '[]'
);

create table if not exists vehicle_classes (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  class text not null check (class in ('sedan','suv','van','sprinter')),
  name text not null,
  passengers int not null,
  luggage int not null,
  inclusions jsonb not null default '[]',
  currency text not null,
  transfer_minor bigint not null,
  hourly_minor bigint not null,
  min_hours int not null default 2,
  per_km_minor bigint not null default 0,
  photo text,
  active boolean not null default true
);

-- Trips and requests ------------------------------------------------------
create table if not exists mkt_trips (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  user_id uuid not null references users(id) on delete cascade,
  traveler_org_id uuid references organizations(id) on delete set null,
  kind text not null check (kind in ('charter','empty_leg','chauffeur')),
  trip_type text check (trip_type in ('one_way','round_trip','multi_leg')),
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists mkt_trips_user_idx on mkt_trips(user_id);

create table if not exists mkt_legs (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references mkt_trips(id) on delete cascade,
  seq int not null,
  from_airport_id uuid not null references mkt_airports(id),
  to_airport_id uuid not null references mkt_airports(id),
  depart_local text not null,
  depart_tz text not null,
  depart_utc timestamptz not null,
  passengers int not null check (passengers between 1 and 400),
  luggage jsonb not null default '{}',
  chauffeur_pickup boolean not null default false,
  chauffeur_dropoff boolean not null default false,
  unique (trip_id, seq)
);

create table if not exists mkt_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  trip_id uuid not null references mkt_trips(id) on delete cascade,
  status text not null default 'submitted' check (status in ('submitted','waiting_for_quotes','offers_received','booked','closed','cancelled')),
  channel text not null default 'native_staging',
  is_test boolean not null default true,
  category_pref text,
  submitted_at timestamptz not null default now(),
  first_offer_at timestamptz,
  sla_due_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists request_dispatches (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references mkt_requests(id) on delete cascade,
  org_id uuid not null references organizations(id) on delete cascade,
  status text not null default 'sent' check (status in ('sent','viewed','declined','quoted')),
  assigned_by uuid references users(id) on delete set null,
  sent_at timestamptz not null default now(),
  unique (request_id, org_id)
);

-- Offers. An offer is a thread of immutable versions. Revising creates a new
-- version; an accepted version can never change (trigger below).
create table if not exists offers (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  request_id uuid not null references mkt_requests(id) on delete cascade,
  org_id uuid not null references organizations(id),
  operating_carrier_org_id uuid not null references organizations(id),
  source text not null default 'portal' check (source in ('portal','email_entry')),
  source_note text,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists offers_request_idx on offers(request_id);

create table if not exists offer_versions (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references offers(id) on delete cascade,
  version int not null,
  aircraft_model_id uuid not null references aircraft_models(id),
  aircraft_unit_id uuid references aircraft_units(id),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  leg_prices jsonb not null,
  subtotal_minor bigint not null check (subtotal_minor > 0),
  tax_lines jsonb not null default '[]',
  tax_status text not null default 'pending_review' check (tax_status in ('provided','pending_review')),
  schedule jsonb not null default '[]',
  seats int not null,
  luggage_note text,
  terms jsonb not null default '{}',
  includes_chauffeur boolean not null default false,
  valid_until timestamptz not null,
  approval_status text not null default 'pending' check (approval_status in ('pending','approved')),
  approved_by_name text,
  approved_role text check (approved_role in ('owner','dispatch')),
  approved_at timestamptz,
  status text not null default 'submitted' check (status in ('submitted','published','superseded','accepted','expired','withdrawn')),
  published_at timestamptz,
  published_by uuid references users(id) on delete set null,
  accepted_at timestamptz,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (offer_id, version)
);

create or replace function offer_versions_guard() returns trigger language plpgsql as $$
begin
  if old.status = 'accepted' then
    if new.leg_prices is distinct from old.leg_prices or new.subtotal_minor is distinct from old.subtotal_minor
       or new.tax_lines is distinct from old.tax_lines or new.currency is distinct from old.currency
       or new.terms is distinct from old.terms or new.schedule is distinct from old.schedule
       or new.valid_until is distinct from old.valid_until or new.aircraft_model_id is distinct from old.aircraft_model_id
       or new.status not in ('accepted') then
      raise exception 'offer version % is accepted and cannot be changed', old.id;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists offer_versions_guard_trg on offer_versions;
create trigger offer_versions_guard_trg before update on offer_versions for each row execute function offer_versions_guard();

-- Empty legs --------------------------------------------------------------
create table if not exists empty_legs (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  org_id uuid not null references organizations(id) on delete cascade,
  aircraft_model_id uuid not null references aircraft_models(id),
  from_airport_id uuid not null references mkt_airports(id),
  to_airport_id uuid not null references mkt_airports(id),
  window_start date not null,
  window_end date not null,
  seats int not null,
  currency text not null,
  price_minor bigint not null,
  restrictions text,
  expires_at timestamptz not null,
  status text not null default 'available' check (status in ('available','sold','withdrawn')),
  fictional boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists empty_leg_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  empty_leg_id uuid not null references empty_legs(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  passengers int not null,
  status text not null default 'requested' check (status in ('requested','operator_confirmed','declined','expired')),
  created_at timestamptz not null default now()
);

-- Bookings ---------------------------------------------------------------
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  trip_id uuid not null references mkt_trips(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  kind text not null check (kind in ('charter','chauffeur')),
  offer_version_id uuid references offer_versions(id),
  booking_status text not null default 'pending_acceptance' check (booking_status in ('pending_acceptance','awaiting_payment','awaiting_supplier_confirmation','confirmed','cancelled','completed')),
  signature_status text not null default 'unsigned' check (signature_status in ('unsigned','signed','needs_reacceptance')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','cleared','partially_refunded','refunded','returned','failed')),
  payment_method text check (payment_method in ('bank_transfer','card')),
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bookings_user_idx on bookings(user_id);

-- One supplier contract and payable per carrier (or chauffeur partner) per
-- booking. Supports separate contracts by leg under one checkout.
create table if not exists booking_contracts (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  org_id uuid not null references organizations(id),
  role text not null check (role in ('air_carrier','chauffeur')),
  leg_seqs jsonb not null default '[]',
  currency text not null,
  amount_minor bigint not null check (amount_minor >= 0),
  traveler_price_minor bigint not null default 0,
  cost_bearer text not null default 'traveler' check (cost_bearer in ('traveler','exjet','operator')),
  confirmation_status text not null default 'pending' check (confirmation_status in ('pending','confirmed','declined')),
  confirmed_by uuid references users(id) on delete set null,
  confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (booking_id, org_id, role)
);

create table if not exists leg_fbos (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  leg_seq int not null,
  side text not null check (side in ('departure','arrival')),
  fbo_id uuid not null references fbos(id),
  status text not null default 'proposed' check (status in ('proposed','confirmed')),
  confirmed_by uuid references users(id) on delete set null,
  confirmed_at timestamptz,
  unique (booking_id, leg_seq, side)
);

create table if not exists chauffeur_rides (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  trip_id uuid not null references mkt_trips(id) on delete cascade,
  booking_id uuid references bookings(id) on delete set null,
  leg_seq int,
  mode text not null check (mode in ('airport_transfer','city_to_city','hourly','round_trip','charter_pickup','charter_dropoff')),
  org_id uuid not null references organizations(id),
  vehicle_class_id uuid not null references vehicle_classes(id),
  pickup jsonb not null,
  dropoff jsonb,
  pickup_local text not null,
  pickup_tz text not null,
  hours int,
  passengers int not null,
  luggage int not null default 0,
  currency text not null,
  supplier_cost_minor bigint not null,
  traveler_price_minor bigint not null,
  included_with_charter boolean not null default false,
  status text not null default 'requested' check (status in ('requested','confirmed','completed','cancelled')),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists contract_templates (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  version int not null,
  title text not null,
  body text not null,
  effective_at timestamptz not null default now(),
  unique (code, version)
);

-- A checkout is an immutable price snapshot. Any material change supersedes
-- it and requires fresh acceptance.
create table if not exists checkouts (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  version int not null,
  offer_version_id uuid references offer_versions(id),
  currency text not null,
  lines jsonb not null,
  subtotal_minor bigint not null,
  fee_bps int not null,
  fee_minor bigint not null,
  tax_minor bigint not null,
  tax_status text not null,
  total_minor bigint not null,
  pay_currency text not null,
  pay_total_minor bigint not null,
  fx jsonb,
  valid_until timestamptz not null,
  status text not null default 'open' check (status in ('open','superseded','paid','expired')),
  fingerprint text not null,
  created_at timestamptz not null default now(),
  unique (booking_id, version)
);
create unique index if not exists checkouts_open_uidx on checkouts(booking_id) where status = 'open';

create table if not exists contract_documents (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  checkout_id uuid not null references checkouts(id) on delete cascade,
  template_id uuid not null references contract_templates(id),
  rendered text not null,
  sha256 text not null,
  status text not null default 'presented' check (status in ('presented','signed','superseded')),
  signed_name text,
  signed_at timestamptz,
  signer_user_id uuid references users(id) on delete set null,
  signer_ip text,
  created_at timestamptz not null default now()
);

create table if not exists wire_receipts (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  file_name text not null,
  sha256 text not null,
  uploaded_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists booking_changes (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  kind text not null,
  material boolean not null,
  detail jsonb not null default '{}',
  requested_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

-- EXPAY ------------------------------------------------------------------
create table if not exists payment_intents (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  booking_id uuid not null references bookings(id) on delete cascade,
  checkout_id uuid not null references checkouts(id),
  method text not null check (method in ('bank_transfer','card')),
  provider text not null,
  provider_ref text not null unique,
  currency text not null,
  amount_minor bigint not null check (amount_minor > 0),
  status text not null default 'requires_action' check (status in ('requires_action','pending','cleared','failed','returned','cancelled')),
  cleared_minor bigint not null default 0,
  refunded_minor bigint not null default 0,
  idempotency_key text not null unique,
  instructions jsonb not null default '{}',
  last_event_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- At most one live payment per checkout: no duplicate charges.
create unique index if not exists payment_intents_live_uidx on payment_intents(checkout_id) where status not in ('failed','cancelled');

create table if not exists provider_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null,
  type text not null,
  object_ref text,
  occurred_at timestamptz,
  payload jsonb not null,
  signature_valid boolean not null,
  result text not null default 'received' check (result in ('received','applied','duplicate','stale_ignored','rejected','exception')),
  detail text,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  unique (provider, event_id)
);

create table if not exists ledger_txns (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  idempotency_key text not null unique,
  booking_id uuid references bookings(id) on delete set null,
  memo text,
  fx jsonb,
  created_at timestamptz not null default now()
);

create table if not exists ledger_entries (
  id bigserial primary key,
  txn_id uuid not null references ledger_txns(id) on delete cascade,
  account text not null,
  org_id uuid references organizations(id) on delete set null,
  booking_id uuid references bookings(id) on delete set null,
  contract_id uuid references booking_contracts(id) on delete set null,
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  debit_minor bigint not null default 0 check (debit_minor >= 0),
  credit_minor bigint not null default 0 check (credit_minor >= 0),
  created_at timestamptz not null default now(),
  check ((debit_minor = 0) <> (credit_minor = 0))
);
create index if not exists ledger_entries_account_idx on ledger_entries(account, currency);
create index if not exists ledger_entries_booking_idx on ledger_entries(booking_id);

create table if not exists payout_accounts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  version int not null,
  currency text not null,
  country text not null,
  bank_name text not null,
  account_last4 text not null,
  token text not null,
  status text not null default 'pending_verification' check (status in ('pending_verification','verified','rejected','superseded')),
  submitted_by uuid references users(id) on delete set null,
  verified_by uuid references users(id) on delete set null,
  verification_method text,
  verified_at timestamptz,
  approved_by uuid references users(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (org_id, version)
);

create table if not exists payouts (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  org_id uuid not null references organizations(id),
  contract_id uuid not null unique references booking_contracts(id),
  payout_account_id uuid references payout_accounts(id),
  currency text not null,
  amount_minor bigint not null check (amount_minor >= 0),
  status text not null default 'pending_review' check (status in ('pending_review','approved','initiated','paid','failed','cancelled')),
  approved_by uuid references users(id) on delete set null,
  approved_at timestamptz,
  provider_ref text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists refunds (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  booking_id uuid not null references bookings(id) on delete cascade,
  payment_intent_id uuid not null references payment_intents(id),
  currency text not null,
  amount_minor bigint not null check (amount_minor > 0),
  allocation jsonb not null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending','settled','failed')),
  idempotency_key text not null unique,
  provider_ref text unique,
  created_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists statement_lines (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  statement_date date not null,
  provider_ref text not null,
  currency text not null,
  amount_minor bigint not null,
  description text,
  match_status text not null default 'unmatched' check (match_status in ('unmatched','matched','exception')),
  matched_intent_id uuid references payment_intents(id) on delete set null,
  note text,
  created_at timestamptz not null default now(),
  unique (provider, provider_ref, statement_date, amount_minor)
);

create table if not exists payment_exceptions (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  booking_id uuid references bookings(id) on delete set null,
  ref text,
  detail text not null,
  status text not null default 'open' check (status in ('open','resolved')),
  resolved_by uuid references users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists fx_rates (
  id uuid primary key default gen_random_uuid(),
  base text not null,
  quote text not null,
  rate_ppm bigint not null check (rate_ppm > 0),
  source text not null,
  as_of timestamptz not null default now(),
  expires_at timestamptz not null
);

-- Which money movement is live where. Staging is sandbox everywhere.
create table if not exists payment_capabilities (
  country text not null,
  currency text not null,
  method text not null,
  partner text not null,
  status text not null default 'sandbox' check (status in ('sandbox','live_verified','not_supported')),
  verified_at timestamptz,
  primary key (country, currency, method)
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  user_id uuid references users(id) on delete set null,
  org_id uuid references organizations(id) on delete set null,
  to_addr text,
  channel text not null check (channel in ('email','sms','in_app')),
  subject text not null,
  body text not null,
  related text,
  delivery text not null check (delivery in ('sink','sent','blocked_unsafe_recipient','not_configured')),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on notifications(user_id);
`;
