# EXJET marketplace (rebuild, test version)

A full stack rebuild of exjet.com as a private jet charter marketplace: search, aircraft listings, a request and quote flow, trips with messaging, accounts with email, phone and license verification, services, jets for sale, insights, legal pages and an admin console.

This branch is a test build. It does not touch the live site.

## Stack
- Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Urbanist
- Postgres schema in `src/lib/schema.ts`
  - With `DATABASE_URL` set (Neon, Supabase or any Postgres) data is persistent
  - Without it, an embedded Postgres (PGlite) runs in memory on Vercel and resets on cold start, or on disk at `.data/pglite` locally
- Sessions: signed HTTP only cookie (`SESSION_SECRET`)
- Email (Resend) and SMS (Twilio) are optional. Without keys, messages are recorded in the outbox and verification codes are shown on screen in test mode only.

## Data
All aircraft, operators and sale listings are placeholder rows marked `sample`. Load real data at `/admin/import` (CSV or JSON), then remove the samples there.

## Run
```
npm ci
npm run dev
```
Set `ADMIN_EMAILS` to give an account admin access. See `.env.example`.

## Booking and estimates

Booking follows four steps at `/book`: route, aircraft class, trip details, review. Estimates come from `src/lib/pricing.ts`:

- Starting hourly rates per class (before 7.5% federal excise tax). Light and VIP have no rate yet, so they show "Quote on request".
- Flight time is great circle distance with a 1.08 routing factor, plus 0.3 h per leg for taxi and climb, minimum 1 h per leg.
- A leg longer than the class range adds 0.75 h for a fuel stop.

Estimates are guidance only; operators quote the final all in price.

Airport coordinates live in `src/lib/airports.ts` (approximate, for estimates and the map only).

The route map uses CARTO light tiles with OpenStreetMap data. Swap to a licensed tile provider before launch.

Design: Geist Sans and Geist Mono, black and white with silver and platinum grays, 1px borders, small radii and 16px line icons (lucide, 1.5 stroke).
