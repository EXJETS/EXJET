# Release checklist: EXJET marketplace and EXPAY (staging)

Status as of 2026-12-13. Everything below the line "EXJET only" needs a decision
or an action from EXJET; nothing in this branch has been deployed to production.

## Done on this branch

- [x] Brand: EXJET's Michroma wordmark everywhere (header, footer, staff, card concept, favicon, app icons, social card); navy #06213E with silver accents; Michroma display with Inter text; executive rules in `docs/brand.md`. Live status green, departure and arrival codes yellow. Lucide icons.
- [x] Executive design standard applied across customer, partner and staff pages: 8px corners, hairlines, small tracked labels, tabular figures.
- [x] Services row on home and booking: Private jet, Group charter, Empty legs, Chauffeur, Accommodations.
- [x] Marketplace: request, operator quotes, compare, select, contract, checkout; chauffeur; stays and events; membership and points.
- [x] EXPAY sandbox only: no live funds, stored balances, cash out or card data. A client receipt is never treated as cleared funds.
- [x] Flight status card on fixture data, labelled Sample (see docs/flight-data.md).
- [x] EXJET card concept on Account, labelled Concept, partner slot blank, no issuer or network named.
- [x] Fictional staging seed and demo accounts (docs/STAGING.md). Email goes to the in-app sink.
- [x] Marketplace off in production unless EXJET turns it on; hosted databases need `EXJET_MARKETPLACE_DB=confirmed`.
- [x] Checks: typecheck, lint, unit tests, production build, phone (390) and desktop (1366) pass with no sideways scroll.

## EXJET only

- [ ] Review the draft pull request and merge it into the rebuild branch when satisfied.
- [ ] Give the Vercel team access needed to run a staging preview (deploys returned 403 from here).
- [ ] Choose a staging Postgres and set `DATABASE_URL` plus `EXJET_MARKETPLACE_DB=confirmed` there only.
- [ ] Production keys in the host's environment, never in the repo: session secret, mail provider, EXPAY bank or payment partner.
- [ ] Choose a live flight data provider (docs/flight-data.md).
- [ ] Say where the FAA operator file lives (private storage, not this public repo) before importing it.
- [ ] Confirm the remaining jet age rule details.
- [ ] Trademark check on "Global Access, On-Demand." before wider use.
- [ ] Card program: any issuer or network name and terms only after a signed agreement.
- [ ] Legal review of charter terms, EXPAY sandbox wording and privacy policy before production.
- [ ] Approve a production release. Turning on `EXJET_MARKETPLACE=on` in production is EXJET's call.
