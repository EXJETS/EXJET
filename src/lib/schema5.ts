// 0005: account approval. Every new account waits for EXJET operations to
// approve it before it can send trip requests. Accounts that existed before
// this migration are marked approved so nobody is locked out. Marketplace
// only: a shared database that is not confirmed for the marketplace keeps its
// users table untouched, and a missing column reads as approved.
export const SCHEMA5_SQL = `
alter table users add column if not exists approval_status text not null default 'pending';
alter table users add column if not exists approved_at timestamptz;
alter table users add column if not exists approved_by uuid;
alter table users add column if not exists approval_note text;
update users set approval_status = 'approved', approved_at = coalesce(approved_at, now()) where approval_status = 'pending';
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'users_approval_status_check') then
    alter table users add constraint users_approval_status_check check (approval_status in ('pending','approved','declined'));
  end if;
end $$;
create index if not exists users_approval_pending_idx on users (created_at) where approval_status = 'pending';
`;
