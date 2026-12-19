// 0006: charter search by departure airport. Fields from the operator listings
// EXJET supplied on Dec 14 2026: safety audit as listed, whether an operator's
// calendar syncs automatically and how long ago it was updated, and whether
// the seat count is known. fleet_rule names an operator's rule in
// src/config/floating-fleets.ts when its listed name does not match it.
// Marketplace only, like 0002 to 0005: a shared database that is not confirmed
// keeps its tables untouched, and queries read these fields through to_jsonb
// so a missing column reads as unknown.
export const SCHEMA6_SQL = `
alter table operators add column if not exists safety_audit text;
alter table operators add column if not exists fleet_rule text;
alter table aircraft add column if not exists seats_confirmed boolean not null default true;
alter table aircraft add column if not exists calendar_synced boolean not null default false;
alter table aircraft add column if not exists calendar_age_hours int;
alter table aircraft add column if not exists calendar_label text;
create index if not exists aircraft_base_icao_idx on aircraft (base_icao) where active;
`;
