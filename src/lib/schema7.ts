// 0007: what the traveler asked for beyond the legs. The aircraft they chose
// on the charter search (type, year, class and a masked registration for
// sample listings, never an operator name), the add ons they ticked, and the
// luggage breakdown. Marketplace only, like 0002 to 0006.
export const SCHEMA7_SQL = `
alter table mkt_requests add column if not exists aircraft_pref jsonb;
alter table mkt_requests add column if not exists addons jsonb not null default '[]'::jsonb;
alter table mkt_requests add column if not exists bags jsonb;
`;
