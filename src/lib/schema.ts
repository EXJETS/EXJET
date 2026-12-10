// EXJET platform schema. Plain Postgres DDL so it runs on PGlite (test)
// and on any managed Postgres (Neon, Supabase, RDS) without changes.
export const SCHEMA_SQL = `
create table if not exists app_meta (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text not null,
  role text not null default 'client' check (role in ('client','admin')),
  account_type text not null default 'individual' check (account_type in ('individual','business')),
  first_name text, middle_name text, last_name text,
  company_name text,
  phone text,
  date_of_birth date,
  email_verified_at timestamptz,
  phone_verified_at timestamptz,
  kyc_status text not null default 'not_started' check (kyc_status in ('not_started','submitted','approved','rejected')),
  kyc_note text,
  terms_version text, terms_accepted_at timestamptz,
  sms_consent_at timestamptz,
  marketing_opt_in boolean not null default false,
  failed_logins int not null default 0,
  locked_until timestamptz,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists verification_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  channel text not null check (channel in ('email','phone')),
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists kyc_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  doc_type text not null,
  file_name text not null,
  file_size int not null,
  sha256 text not null,
  storage text not null default 'metadata_only',
  created_at timestamptz not null default now()
);

create table if not exists operators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  certificate text,
  base_icao text,
  rfq_email text,
  safety_tier text check (safety_tier in ('Platinum','Gold+','Gold','Not rated')),
  floating_fleet boolean not null default false,
  active boolean not null default true,
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists aircraft (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null,
  manufacturer text not null,
  category text not null,
  year int,
  tail text,
  seats int not null,
  range_nm int,
  cruise_kts int,
  base_icao text, base_city text,
  amenities jsonb not null default '[]',
  photos jsonb not null default '[]',
  description text,
  operator_id uuid references operators(id) on delete set null,
  featured boolean not null default false,
  active boolean not null default true,
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists rfqs (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  user_id uuid not null references users(id) on delete cascade,
  trip_type text not null check (trip_type in ('one_way','round_trip','multi_leg')),
  legs jsonb not null,
  passengers int not null,
  category text,
  aircraft_id uuid references aircraft(id) on delete set null,
  bags jsonb not null default '{}',
  pets boolean not null default false,
  notes text,
  status text not null default 'submitted' check (status in ('submitted','sourcing','quoted','accepted','contracted','completed','cancelled')),
  inbox text not null,
  matched_aircraft int not null default 0,
  sla_due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table rfqs add column if not exists types jsonb not null default '[]';
alter table rfqs add column if not exists addons jsonb not null default '[]';
alter table rfqs add column if not exists service text not null default 'jet';
alter table rfqs add column if not exists cargo jsonb;

create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references rfqs(id) on delete cascade,
  aircraft_type text not null,
  category text,
  year int,
  seats int,
  operator_name text,
  safety_tier text,
  price_cents bigint not null,
  taxes_cents bigint not null default 0,
  valid_until timestamptz,
  status text not null default 'offered' check (status in ('offered','accepted','declined','expired')),
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  rfq_id uuid not null references rfqs(id) on delete cascade,
  sender text not null check (sender in ('client','exjet','system')),
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  service text not null,
  user_id uuid references users(id) on delete set null,
  name text not null, email text not null, phone text, company text,
  details jsonb not null default '{}',
  inbox text not null,
  status text not null default 'new' check (status in ('new','in_progress','closed')),
  created_at timestamptz not null default now()
);

create table if not exists sale_listings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null,
  category text not null,
  year int,
  serial text,
  total_time_hours int,
  landings int,
  engine_program text,
  location text,
  price_cents bigint,
  price_on_request boolean not null default true,
  inspections jsonb not null default '[]',
  photos jsonb not null default '[]',
  description text,
  submitted_by uuid references users(id) on delete set null,
  seller_role text,
  documents jsonb not null default '[]',
  status text not null default 'pending' check (status in ('pending','live','sold','rejected')),
  sample boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists outbox (
  id uuid primary key default gen_random_uuid(),
  to_addr text not null,
  subject text not null,
  body text not null,
  related text,
  status text not null default 'queued' check (status in ('queued','sent','not_configured','failed')),
  error text,
  created_at timestamptz not null default now()
);

create table if not exists events (
  id bigserial primary key,
  kind text not null,
  ref text,
  actor text,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists login_attempts (
  id bigserial primary key,
  email text not null,
  ok boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists rfqs_user_idx on rfqs(user_id);
create index if not exists quotes_rfq_idx on quotes(rfq_id);
create index if not exists messages_rfq_idx on messages(rfq_id);
create index if not exists aircraft_category_idx on aircraft(category);
create index if not exists events_created_idx on events(created_at desc);
`;
