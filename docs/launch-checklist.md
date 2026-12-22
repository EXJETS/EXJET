# exjet.com launch checklist

Website first. Staging is PR #80 and the private preview. Nothing goes live until EXJET reviews the preview and says go live.

Status: **Done**, **Yours** (waiting on EXJET), **Counsel** (attorney review). Updated Dec 22 2026.

## 1. Brand and design

| Item | Status | Note |
|---|---|---|
| Nav bar mark | Done | Chevron alone, slim bar |
| Wordmark | Done | Michroma EXJET, about 21% bolder (Dec 20), navy #06213E and platinum |
| Icons | Done | One set: Lucide (ISC), 1.5 stroke everywhere (Dec 21). See THIRD_PARTY_NOTICES.md |
| Layout | Done | One head, section and closing template on every page; hubs grouped; one heading order (Dec 22) |
| Photography | Yours | 8 manufacturer marketing photos with no written license. Get written permission or a stock license, or replace, before launch. Light and VIP classes and 34 of 42 aircraft types show a navy panel, no photo |

## 2. Services and pages

| Item | Status | Note |
|---|---|---|
| Offers | Done | Jet charter, Confirmed one ways, Membership (Dec 21). Aircraft sales, group and cargo hidden, not deleted |
| Membership price | Done | $65,000 for 1 year and $35,000 for 3 years, paid up front, no automatic renewal (Dec 21) |
| Savings comparison | Done | Challenger 300 at $7,000 to $9,200 an hour plus the fee against a $13,000 jet card; subject to FET on U.S. flights; members pay operators directly |
| Operator network | Done | 285 ARGUS rated operators, 2,600+ jets, approved types only |
| Empty legs label | Yours | Site says "Confirmed one ways" (Dec 17); later messages say "Empty leg". Keep or change |
| Insights | Done | 75 articles |

## 3. Requests and inboxes

| Item | Status | Note |
|---|---|---|
| Routing | Done | Charter, one ways and membership to charter@exjet.com |
| Inboxes exist | Yours | Confirm charter@exjet.com is live and who answers it |
| Production email | Yours | Resend account, verified exjet.com sending domain (DNS records), RESEND_API_KEY |

## 4. SEO

| Item | Status | Note |
|---|---|---|
| Titles, descriptions, canonicals, JSON-LD, sitemap, robots, llms.txt | Done | Previews never indexed |
| Search Console and Bing | Yours | Verify exjet.com and submit the sitemap after launch |

## 5. Legal

| Item | Status | Note |
|---|---|---|
| Broker disclosures (14 CFR 295) | Done | Footer, results, booking, service pages |
| Terms, privacy, privacy choices, refunds, cookies, accessibility, membership terms | Counsel | Drafted on the site, marked for attorney review |
| Open answers | Yours, Counsel | Broker insurance limits and the other open legal points in the legal notes |

## 6. Go live

| Item | Status | Note |
|---|---|---|
| Vercel | Yours | Grant access to the Vercel team, or create the project from the EXJETS/EXJET repo yourself |
| Production settings | Yours | NEXT_PUBLIC_SITE_URL=https://exjet.com, SESSION_SECRET (long random), DATABASE_URL (Postgres), ADMIN_EMAILS, RESEND_API_KEY, EMAIL_FROM. Optional: TWILIO_* for phone codes |
| Production build | Done | Builds and runs with production settings; marketplace, sample tails and sample auctions off (Dec 22) |
| Merge PR #80 and deploy | Yours | Only after EXJET says go live |
| DNS for exjet.com | Yours | Point to Vercel, check HTTPS |
| Analytics | Yours | Choose a tool; cookie notice follows it |
