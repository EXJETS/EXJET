# exjet.com launch checklist

Website first. Staging is PR #80 and the private preview. Nothing goes live until EXJET reviews the preview and says go live.

Status: **Done**, **Yours** (waiting on EXJET), **Counsel** (attorney review).

## 1. Brand

| Item | Status | Note |
|---|---|---|
| Nav bar mark | Done | Chevron alone, slim bar 52 px phone, 64 px desktop |
| Wordmark | Done | Michroma EXJET everywhere else, navy #06213E and platinum |
| Icons and favicon | Done | Jet focused set, app icons and favicon from the wordmark |
| Photography | Counsel | Private jet images; the 747 freighter and 777 hero photos stay in the private preview until rights are cleared |

## 2. Services and pages

| Item | Status | Note |
|---|---|---|
| Four services | Done | Charter, Confirmed one ways, Group charter, Cargo charter |
| Empty legs label | Yours | Site says "Confirmed one ways" (Dec 17). Dec 18 list said "Empty Leg" |
| Hidden pages | Done | Membership, sales, management, dry lease, fractional kept, unlinked, not indexed, out of the sitemap |
| Search boxes | Done | Charter box, Group box (travelers, bags, airliner class), Cargo box (weight, pieces, freighter class). Best fit by passengers, bags and distance |

## 3. Requests and inboxes

| Item | Status | Note |
|---|---|---|
| Routing | Done | Charter and one ways to charter@exjet.com, group to group@exjet.com, cargo to cargo@exjet.com |
| Inboxes exist | Yours | Create group@ and cargo@ before launch, and name who answers each |
| Production email | Yours | Resend key and verified sending domain in production settings |
| Marketplace flag | Done | Off in production; requests go to the desk inboxes |

## 4. SEO

| Item | Status | Note |
|---|---|---|
| Titles, descriptions, canonicals, JSON-LD | Done | Broker wording, three desk contact points |
| Sitemap and robots | Done | Previews never indexed; hidden services left out |
| llms.txt | Done | Four services, three inboxes |
| Search Console and Bing | Yours | Verify exjet.com and submit the sitemap after launch |

## 5. Legal

| Item | Status | Note |
|---|---|---|
| Broker disclosures (14 CFR 295) | Done | Footer, results, booking, checkout, service pages |
| Terms, privacy, refunds, cookies, accessibility | Counsel | Drafted on the site |
| Open points | Counsel | Broker role, broker insurance, cargo arranging authority, firm price and "Confirmed" claims, refund timing, privacy, arbitration |

## 6. Go live

| Item | Status | Note |
|---|---|---|
| Production settings | Yours | Database, session secret, site URL, inbox overrides if needed |
| Merge PR #80 and deploy | Yours | Only after EXJET says go live |
| DNS for exjet.com | Yours | Point to Vercel, check HTTPS |
| Analytics | Yours | Choose a tool; cookie notice follows it |
