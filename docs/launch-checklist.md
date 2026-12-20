# exjet.com launch checklist

Website first. Staging is PR #80 and the private preview. Nothing goes live until EXJET reviews the preview and says go live.

Status: **Done**, **Yours** (waiting on EXJET), **Counsel** (attorney review).

## 1. Brand

| Item | Status | Note |
|---|---|---|
| Nav bar mark | Done | Chevron alone, slim bar 52 px phone, 64 px desktop |
| Wordmark | Done | Michroma EXJET everywhere else, navy #06213E and platinum |
| Icons and favicon | Done | Jet focused set, app icons and favicon from the wordmark |
| Photography | Done | Private jet images only. Group and cargo photos no longer needed for launch |

## 2. Services and pages

| Item | Status | Note |
|---|---|---|
| Four services | Done | Jet charter, Confirmed one ways, Membership, Aircraft sales & acquisitions (Dec 20) |
| Empty legs label | Yours | Site says "Confirmed one ways" (Dec 17). Dec 20 list said "Empty leg" |
| Membership price | Settled | $35,000 for 3 years, paid up front (Dec 20). Replaces $55,000 a year (Dec 20), $75,000 (Dec 17) and $25,000 founding. Whether a $55,000 tier stays is open |
| Sales and acquisition fee | Settled | $150,000 flat or 2% of the price, whichever is greater (Dec 20) |
| Aircraft sales | Done | 2014 Citation M2 sold (N74KM, $3.3M), off market 2010 G550 under NDA, buyer briefs, sell your aircraft |
| Sample auctions | Done | Hidden until real lots exist (switch EXJET_SAMPLE_AUCTIONS) |
| Hidden pages | Done | Group charter, cargo charter, management, dry lease, fractional kept, unlinked, not indexed |
| Search box | Done | Jet charter box. Best fit by passengers, bags and distance |

## 3. Requests and inboxes

| Item | Status | Note |
|---|---|---|
| Routing | Done | Charter, one ways and membership to charter@exjet.com; sales to sales@exjet.com |
| Inboxes exist | Yours | Confirm charter@ and sales@ are live, and who answers each |
| Production email | Yours | Resend key and verified sending domain in production settings |
| Marketplace flag | Done | Off in production; requests go to the desk inboxes |

## 4. SEO

| Item | Status | Note |
|---|---|---|
| Titles, descriptions, canonicals, JSON-LD | Done | Broker wording, two desk contact points |
| Sitemap and robots | Done | Previews never indexed; hidden services left out |
| llms.txt | Done | Four services, two inboxes |
| Search Console and Bing | Yours | Verify exjet.com and submit the sitemap after launch |

## 5. Legal

| Item | Status | Note |
|---|---|---|
| Broker disclosures (14 CFR 295) | Done | Footer, results, booking, checkout, service pages |
| Terms, privacy, refunds, cookies, accessibility | Counsel | Drafted on the site |
| Open points | Counsel | Broker role, broker insurance, membership terms, aircraft sales role, firm price and "Confirmed" claims, refund timing, privacy, arbitration |

## 6. Go live

| Item | Status | Note |
|---|---|---|
| Production settings | Yours | Database, session secret, site URL, inbox overrides if needed |
| Merge PR #80 and deploy | Yours | Only after EXJET says go live |
| DNS for exjet.com | Yours | Point to Vercel, check HTTPS |
| Analytics | Yours | Choose a tool; cookie notice follows it |
