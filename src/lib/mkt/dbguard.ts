// Guard against touching a shared or production database from a staging build.
// With no DATABASE_URL the app uses its own local or in-memory database, so the
// marketplace may create its tables and fictional seed there. With a
// DATABASE_URL, someone has to state that this database was set up for the
// marketplace (EXJET_MARKETPLACE_DB=confirmed). Otherwise the marketplace
// migrations, seed and screens stay off, and the base site runs as before.
export function marketplaceDbAllowed() {
  return !process.env.DATABASE_URL || process.env.EXJET_MARKETPLACE_DB === "confirmed";
}
