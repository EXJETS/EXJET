# EXJET marketplace and EXPAY: staging guide

This branch adds EXJET's own charter intake, operator database, RFQ and quote
flow, traveler trips, chauffeur, hotels and events, membership and points, and
the EXPAY sandbox. Avinode is removed from the new build. Production is untouched:
the marketplace is off in production unless someone turns it on after EXJET approves.

Everything here is staging. Partners, travelers and prices in the seed are
fictional. Email goes to an in-app sink, payments use the EXPAY sandbox, and no
real operator, traveler, bank or card network is contacted.

## Run it locally

```bash
npm install
npm run db:migrate          # creates tables in .data/pglite (or DATABASE_URL, see below)
npm run db:seed             # loads the fictional staging seed
npm run dev                 # http://localhost:3000
```

Production-like run:

```bash
npm run build
EXJET_MARKETPLACE=on SESSION_SECRET=<long random string> npm start
```

`PGLITE_DIR=/some/dir` keeps the local database somewhere else; `PGLITE_DIR=memory`
starts empty every time (tests use this).

### Using a hosted Postgres

With `DATABASE_URL` set, the marketplace migrations, seed and screens stay off
unless you also set `EXJET_MARKETPLACE_DB=confirmed`. Only set that on a database
created for staging. This keeps a preview that shares a production database
from changing it.

## Demo accounts

All use the password `ExjetStaging!2026`. They exist only in the staging seed.

| Role | Email |
| --- | --- |
| Traveler | traveler@example.test, traveler2@example.test, newtraveler@example.test |
| Operations | ops@example.test |
| Operator verification | verifier@example.test |
| Finance | finance@example.test |
| Admin | admin@example.test |
| Charter operator | northstar.owner@example.test, northstar.agent@example.test, northstar.dispatch@example.test, pacific.owner@example.test, pacific.agent@example.test, lakeshore.owner@example.test, aurelia.owner@example.test, riviera.owner@example.test |
| Broker | silver.broker@example.test |
| Chauffeur partner | coastline.dispatch@example.test, hudson.dispatch@example.test, metroplex.dispatch@example.test, azur.dispatch@example.test |
| Hotel and event partner | solstice.owner@example.test, cotedor.owner@example.test, gridline.owner@example.test, grandstand.owner@example.test |

## Importing the operator database

```bash
# Dry run: shows mapping, counts, duplicates and rejected rows. Writes nothing.
npm run import -- faa_part135 path/to/faa-part135-operators.xlsx --rejected
# Apply. Safe to run again: matching rows update, nothing is duplicated.
npm run import -- faa_part135 path/to/faa-part135-operators.xlsx --apply
# EXJET's own roster (operators, tails, contacts) as CSV or XLSX
npm run import -- fleet_roster path/to/roster.csv --apply
```

Imported operators are never marked verified and never get RFQs until someone in
operations approves them on the Operator database screen. Aircraft are matched by
make, model and serial, not by tail number. Contacts are visible to staff only.

Jet age rule (configurable in `src/lib/mkt/eligibility.ts`): aircraft from 2000 or
newer, plus Bombardier Global, Gulfstream GIV and newer, and Falcon 900 and 2000
families. An aircraft with no known year is not eligible unless the exception
covers it. Ineligible aircraft stay in the database but never appear in search
or RFQs.

## Walking the main flow

1. Sign in as traveler. Book a charter: Orange County to Teterboro, round trip.
2. Sign in as ops. Requests and quotes: review the shortlist, then send individual RFQs.
   Email sink shows each RFQ with its secure quote link.
3. Open a quote link (no account needed) and submit a quote. For a second quote,
   use Quote inbox to simulate an emailed reply, then enter the quote from it.
4. Publish both quotes (owner or dispatch approval is required).
5. As traveler: compare, choose, add the included car, sign, pay by bank transfer.
6. As finance: on Bookings, send the sandbox bank events (seen, then cleared).
7. As ops: confirm the FBO for each leg and record each supplier confirmation.
   The trip shows Booking confirmed only after funds clear and every supplier confirms.
8. EXPAY and finance shows GMV, fee revenue, payment costs, included car cost,
   supplier payables, tax and the payout queue, per currency.

## Brand on this branch

EXJET's own identity: the wide Michroma EXJET wordmark and lockup (official vector in
`public/brand/exjet-wordmark.svg`, white and silver versions beside it; favicon, app icons
and social card built from it by `scripts/brand/build-icons.mjs`) on navy #06213E. The old chevron is retired.
Ink navy `#0A1F44` with white and metal, green only for live status, yellow only
for departure and arrival codes. Michroma display and small caps, Inter text,
tabular figures, no decorative gradients or textures. Logo components are in
`src/components/BrandMark.tsx`, tokens in `src/app/globals.css`. The six brand
areas (voice, tone, colors, font, icons and assets, graphic design) are in
`docs/brand.md`.

## Flight status

Confirmed trips show a Sample flight status card from the fixture feed. See
`docs/flight-data.md`. Release steps are in `docs/release-checklist.md`.

## Checks

```bash
npm run typecheck
npm run lint
npm test                    # 31 tests, including the five demo scenarios
npm run build
```
