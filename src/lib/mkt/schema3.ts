// Migration 0003: passenger manifests. Manifests are sensitive: only the
// traveler, EXJET staff and the operating carrier of a booking that is past
// payment can read them.
export const MANIFEST_SQL = `
create table if not exists manifests (
  booking_id uuid primary key references bookings(id) on delete cascade,
  lead_name text not null,
  lead_phone text,
  passengers jsonb not null default '[]',
  updated_by uuid references users(id) on delete set null,
  updated_at timestamptz not null default now()
);
`;
