// Migration 0004: revised spec of Dec 13 2026.
// - Operator database: model codes, aircraft eligibility (age rule), private
//   contacts with one designated quote desk, hospitality partner kinds.
// - Email-first RFQs: ops shortlist, outbound RFQ messages through the email
//   sink, secure quote links without accounts, a test inbox for replies.
// - Hotels and experiences, membership, partner-funded perks, points ledger.
// - Configurable marketplace rules (age rule, fees by product, nonmember
//   eligibility).
export const SCHEMA4_SQL = /* sql */ `
alter table organizations drop constraint if exists organizations_kind_check;
alter table organizations add constraint organizations_kind_check check (kind in ('operator','broker','chauffeur','traveler_org','hotel','experience'));
alter table organizations add column if not exists authority_note text;

alter table org_contacts drop constraint if exists org_contacts_purpose_check;
alter table org_contacts add constraint org_contacts_purpose_check check (purpose in ('quoting','dispatch','finance','general','charter_desk','fulfillment'));
alter table org_contacts add column if not exists is_quote_desk boolean not null default false;
alter table org_contacts add column if not exists title text;
alter table org_contacts add column if not exists verification_status text not null default 'unverified';
alter table org_contacts add column if not exists verified_by uuid references users(id) on delete set null;
alter table org_contacts add column if not exists verified_at timestamptz;
alter table org_contacts add column if not exists source text not null default 'staging_seed';
alter table org_contacts add column if not exists last_checked_at timestamptz;
create unique index if not exists org_contacts_quote_desk_uidx on org_contacts(org_id) where is_quote_desk;
create unique index if not exists org_contacts_email_uidx on org_contacts(org_id, lower(email)) where email is not null;

alter table aircraft_models add column if not exists family text;
alter table aircraft_models add column if not exists launch_year int;
alter table aircraft_models add column if not exists kind text not null default 'jet';

create table if not exists aircraft_model_codes (
  code text primary key,
  model_id uuid not null references aircraft_models(id) on delete cascade,
  source text not null,
  created_at timestamptz not null default now()
);

alter table aircraft_units add column if not exists source_model_code text;
alter table aircraft_units add column if not exists eligibility_status text not null default 'ineligible' check (eligibility_status in ('eligible','ineligible'));
alter table aircraft_units add column if not exists eligibility_basis text;
alter table aircraft_units add column if not exists eligibility_reason text;
alter table aircraft_units add column if not exists eligibility_checked_at timestamptz;
create index if not exists aircraft_units_operator_idx on aircraft_units(operator_org_id);

create table if not exists marketplace_rules (
  key text primary key,
  value jsonb not null,
  note text,
  updated_by uuid references users(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists fee_rules (
  product text primary key check (product in ('charter','empty_leg','ground','ground_included','hotel','event')),
  bps int not null check (bps between 0 and 2000),
  applies boolean not null,
  status text not null default 'staging_default' check (status in ('staging_default','confirmed','needs_partner_terms')),
  note text,
  updated_by uuid references users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- RFQs: ops reviews the shortlist before anything goes out.
create table if not exists rfq_shortlists (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references mkt_requests(id) on delete cascade,
  org_id uuid not null references organizations(id) on delete cascade,
  score int not null,
  reasons jsonb not null default '[]',
  matched_units int not null default 0,
  status text not null default 'suggested' check (status in ('suggested','approved','removed')),
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamptz,
  unique (request_id, org_id)
);

alter table request_dispatches add column if not exists rfq_ref text;
alter table request_dispatches add column if not exists contact_id uuid references org_contacts(id) on delete set null;
alter table request_dispatches add column if not exists channel text not null default 'email';
create unique index if not exists request_dispatches_rfq_ref_uidx on request_dispatches(rfq_ref) where rfq_ref is not null;

create table if not exists quote_links (
  id uuid primary key default gen_random_uuid(),
  dispatch_id uuid not null references request_dispatches(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- Every inbound email lands here as data. Nothing in it is executed.
create table if not exists inbound_emails (
  id uuid primary key default gen_random_uuid(),
  mailbox text not null,
  message_id text not null unique,
  from_addr text not null,
  to_addr text,
  subject text not null,
  body text not null,
  attachments jsonb not null default '[]',
  received_at timestamptz not null default now(),
  is_test boolean not null default true,
  matched_dispatch_id uuid references request_dispatches(id) on delete set null,
  match_method text,
  status text not null default 'unmatched' check (status in ('unmatched','matched','ignored','converted')),
  extracted jsonb,
  reviewed_by uuid references users(id) on delete set null,
  reviewed_at timestamptz,
  offer_version_id uuid references offer_versions(id) on delete set null
);

alter table offers drop constraint if exists offers_source_check;
alter table offers add constraint offers_source_check check (source in ('portal','email_entry','quote_link','email_reply'));
alter table offers add column if not exists inbound_email_id uuid references inbound_emails(id) on delete set null;

alter table offer_versions add column if not exists held_until timestamptz;
alter table offer_versions add column if not exists approval_conditions text;

-- Hospitality and experiences ---------------------------------------------
create table if not exists hospitality_listings (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  org_id uuid not null references organizations(id) on delete cascade,
  kind text not null check (kind in ('hotel','resort','villa','f1_hospitality','sports','private_event')),
  name text not null,
  market text not null,
  country text not null,
  airport_codes jsonb not null default '[]',
  description text not null,
  categories jsonb not null default '[]',
  capacity int,
  currency text not null,
  from_price_minor bigint,
  inventory_source text not null,
  inventory_expires_at timestamptz,
  availability_status text not null default 'on_request' check (availability_status in ('on_request','confirmed_inventory','sold_out')),
  conditions text,
  fictional boolean not null default false,
  public boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists hospitality_requests (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  trip_id uuid references mkt_trips(id) on delete set null,
  user_id uuid not null references users(id) on delete cascade,
  listing_id uuid not null references hospitality_listings(id),
  start_date date not null,
  end_date date not null,
  guests int not null check (guests between 1 and 200),
  category text,
  notes text,
  status text not null default 'requested' check (status in ('requested','quoted','accepted','confirmed','declined','cancelled','expired')),
  currency text,
  quote_minor bigint,
  tax_minor bigint,
  quote_terms text,
  quote_valid_until timestamptz,
  fee_bps int,
  fee_minor bigint,
  supplier_confirmation text,
  fulfillment_note text,
  perk_redemption_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Membership, perks and points ------------------------------------------
create table if not exists membership_plans (
  code text primary key,
  name text not null,
  currency text not null,
  price_minor bigint not null,
  period_months int not null,
  fee_bps int not null,
  entitlements jsonb not null default '[]',
  staging_only boolean not null default true
);

create table if not exists memberships (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  user_id uuid not null references users(id) on delete cascade,
  plan_code text not null references membership_plans(code),
  status text not null default 'pending_payment' check (status in ('pending_payment','active','lapsed','cancelled')),
  use_scope text not null default 'personal_and_business',
  starts_on date,
  ends_on date,
  renews boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists memberships_live_uidx on memberships(user_id) where status in ('pending_payment','active');

create table if not exists membership_invoices (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  membership_id uuid not null references memberships(id) on delete cascade,
  period_start date not null,
  period_end date not null,
  currency text not null,
  amount_minor bigint not null,
  status text not null default 'open' check (status in ('open','paid','void')),
  paid_at timestamptz,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists perks (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  partner_org_id uuid not null references organizations(id),
  listing_id uuid references hospitality_listings(id) on delete set null,
  title text not null,
  description text not null,
  kind text not null check (kind in ('hotel','event','ground','other')),
  funded_by text not null check (funded_by in ('partner','exjet','shared')),
  exjet_cost_currency text not null,
  exjet_cost_minor bigint not null default 0,
  points_cost int not null default 0,
  members_only boolean not null default true,
  quantity_total int,
  quantity_redeemed int not null default 0,
  valid_from date,
  valid_to date,
  conditions text,
  fictional boolean not null default false,
  active boolean not null default true
);

create table if not exists perk_redemptions (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  perk_id uuid not null references perks(id),
  user_id uuid not null references users(id) on delete cascade,
  trip_id uuid references mkt_trips(id) on delete set null,
  hospitality_request_id uuid references hospitality_requests(id) on delete set null,
  status text not null default 'requested' check (status in ('requested','confirmed','cancelled')),
  points_spent int not null default 0,
  idempotency_key text not null unique,
  created_at timestamptz not null default now()
);

-- Points never have a cash value in this release and cannot be cashed out.
create table if not exists points_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  kind text not null check (kind in ('pending','earn','redeem','expire','reverse','release')),
  points int not null,
  booking_id uuid references bookings(id) on delete set null,
  redemption_id uuid references perk_redemptions(id) on delete set null,
  idempotency_key text not null unique,
  note text,
  production boolean not null default false check (production = false),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists points_entries_user_idx on points_entries(user_id);

-- Downstream arrangements to review when a flight changes. Operations decides;
-- nothing is changed automatically.
create table if not exists ops_flags (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  booking_id uuid references bookings(id) on delete cascade,
  trip_id uuid references mkt_trips(id) on delete cascade,
  entity text not null,
  entity_id uuid,
  detail text not null,
  status text not null default 'open' check (status in ('open','resolved')),
  resolved_by uuid references users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

alter table bookings drop constraint if exists bookings_kind_check;
alter table bookings add constraint bookings_kind_check check (kind in ('charter','chauffeur','empty_leg'));
alter table chauffeur_rides add column if not exists fee_bps int not null default 0;
alter table chauffeur_rides add column if not exists fee_minor bigint not null default 0;
alter table payment_intents add column if not exists purpose text not null default 'booking' check (purpose in ('booking','membership','ride'));
alter table payment_intents alter column booking_id drop not null;
alter table payment_intents alter column checkout_id drop not null;
alter table payment_intents add column if not exists membership_invoice_id uuid references membership_invoices(id) on delete set null;
alter table payment_intents add column if not exists ride_id uuid references chauffeur_rides(id) on delete set null;
create unique index if not exists payment_intents_invoice_live_uidx on payment_intents(membership_invoice_id) where status not in ('failed','cancelled') and membership_invoice_id is not null;
create unique index if not exists payment_intents_ride_live_uidx on payment_intents(ride_id) where status not in ('failed','cancelled') and ride_id is not null;

insert into fee_rules (product, bps, applies, status, note) values
  ('charter', 400, true, 'staging_default', '4% marketplace and payment fee on the eligible pre-tax quoted subtotal'),
  ('empty_leg', 400, true, 'staging_default', 'Same as charter'),
  ('ground', 400, true, 'staging_default', 'Paid standalone chauffeur bookings'),
  ('ground_included', 0, false, 'confirmed', 'A car included with a charter is never charged again'),
  ('hotel', 400, false, 'needs_partner_terms', 'Set per partner agreement before charging'),
  ('event', 400, false, 'needs_partner_terms', 'Set per partner agreement before charging')
on conflict (product) do nothing;

insert into marketplace_rules (key, value, note) values
  ('aircraft_eligibility', '{"minYear":2000,"exceptionFamilies":["Bombardier Global","Gulfstream GIV and newer","Dassault Falcon 900","Dassault Falcon 2000"],"excludedFamilies":[],"inferYearFromModelLaunch":true,"kinds":["jet"]}', 'Owner instruction Dec 13 2026. Inference from model launch year uses the EXJET reference table and needs review.'),
  ('nonmember_booking', '{"charter":true,"empty_leg":true,"ground":true,"hotel":false,"event":false}', 'Which products a nonmember can book. Members always can.')
on conflict (key) do nothing;

insert into membership_plans (code, name, currency, price_minor, period_months, fee_bps, entitlements, staging_only) values
  ('individual_annual', 'EXJET Individual Membership', 'USD', 2500000, 12, 400,
   '["Personal or business travel for the named member","Member perks catalog","Hotel and event access requests","Points on eligible bookings"]', true)
on conflict (code) do nothing;
`;
