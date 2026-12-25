// 0008: confirmed one ways (empty legs) that the EXJET desk posts for the website.
// Core platform, not marketplace. The operator name stays on the desk side; the
// public card shows the aircraft, the date window and the price the desk enters.
export const SCHEMA8_SQL = `
create table if not exists one_ways (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  from_icao text not null,
  from_city text not null,
  to_icao text not null,
  to_city text not null,
  depart_date date not null,
  window_days int not null default 1 check (window_days between 1 and 14),
  maker text not null,
  type text not null,
  category text not null,
  seats int not null check (seats between 1 and 19),
  price_cents bigint check (price_cents is null or price_cents > 0),
  operator_name text,
  photo text,
  status text not null default 'live' check (status in ('live','hidden','booked')),
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists one_ways_live_idx on one_ways (status, depart_date);
`;
