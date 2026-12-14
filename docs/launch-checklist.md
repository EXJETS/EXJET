# exjet.com launch checklist

Website first. The marketplace and EXPAY stay on staging, behind `EXJET_MARKETPLACE`, off in production.

Status: **Done**, **In progress**, **Yours** (waiting on EXJET).

## 1. Corporate identity

| Item | Status | Note |
|---|---|---|
| Logo | Done | Chevron and EXJET wordmark, `public/brand/*.svg` |
| Colors | Done | Navy, white, metal. Green live, yellow departure and arrival |
| Type | Done | Michroma for wordmark and display, Inter for text |
| Voice and tone | Done | Executive, short. Brand guidelines page |

## 2. Icons

| Item | Status | Note |
|---|---|---|
| Jet focused set | Done | `src/components/icons/jet.tsx`, Lucide line style |
| Six service icons | Done | Jet charter, Empty legs, Dry lease, Fractional, Membership, Aircraft for sale |
| UI action icons | Done | Lucide, actions only |

## 3. Assets

| Item | Status | Note |
|---|---|---|
| Logo files | Done | SVG navy and light, app icons 192 and 512, Apple touch icon |
| Favicon | Done | `exjet-icon.svg` plus PNG |
| Photography | Yours | Current images show the maker's own aircraft. Confirm usage rights or supply EXJET photos |
| Social share image | In progress | Uses the G700 hero today. A branded 1200 x 630 card is next |

## 4. Wireframe and UX/UI framework

| Item | Status | Note |
|---|---|---|
| Wireframe | Done | EXJET wireframe page |
| UX/UI framework | Done | EXJET UX/UI framework page, phone and desktop |
| App design | Done | EXJET app design page |

## 5. Page by page content

| Page | Status | Note |
|---|---|---|
| Home | Done | Six services, membership from $25,000 |
| Jet charter | Done | |
| Empty legs | Done | Public request form; live board stays on staging |
| Dry lease | Done | New page, sales desk |
| Fractional | Done | New page, sales desk |
| Membership | Done | From $25,000, individual founding members |
| Aircraft for sale | Done | |
| About, how it works, contact | Done | Shortened |
| Help center, insights articles | Yours | Long form by nature. Approve or cut |
| Group charter, air cargo pages | Done | Removed; old links redirect to Jet charter |

## 6. SEO and AI search

| Item | Status | Note |
|---|---|---|
| Titles, descriptions, canonicals | Done | |
| Sitemap and robots | Done | Previews are never indexed |
| Structured data | Done | Organization, WebSite, Service, Article, FAQ, Blog, ItemList and Breadcrumb JSON-LD |
| Technical audit, 51 pages | Done | Unique titles, canonicals, one H1, social cards, 0 broken links |
| llms.txt | Done | Six services |
| llms-full.txt | Done | Full article text for AI answer engines |
| Insights articles | Done | 12 articles, one guide per service |
| Keyword plan | Done | docs/seo-plan.md |
| AI crawler policy | Yours | Allow or block AI training crawlers (all allowed today) |
| Bing Webmaster Tools | Yours | Verify exjet.com and submit the sitemap |
| Google Business Profile | Yours | Dallas Fort Worth listing, if EXJET has a public address |
| Google Search Console | Yours | Verify exjet.com and submit the sitemap |
| Backlinks and listings | Yours | Plan in docs/seo-plan.md section 7; no paid links |

## 7. Legal pages

| Item | Status | Note |
|---|---|---|
| Terms, privacy, cookies, acceptable use, marketplace disclosure | In progress | Drafted on the site |
| Counsel review | Yours | Include dry lease and fractional wording |

## 8. Forms and inboxes

| Item | Status | Note |
|---|---|---|
| Routing | Done | Charter, empty legs, membership: charter@exjet.com. Sales, dry lease, fractional: sales@exjet.com |
| Staging | Done | Test sink only, no real email |
| Production email service | Yours | Resend key and verified sending domain in Vercel production settings |
| Inbox owners | Yours | Confirm who answers each inbox |

## 9. Analytics

| Item | Status | Note |
|---|---|---|
| Analytics tool | Yours | Choose one (for example Vercel Web Analytics) |
| Cookie notice | In progress | Follows the tool chosen |

## 10. Domain, DNS and hosting

| Item | Status | Note |
|---|---|---|
| Hosting | Done | Vercel project builds every branch preview |
| Production settings | Yours | Database, session secret, site URL. Marketplace flag stays off |
| Merge PR #80 and the rebuild branch to main | Yours | |
| Production deploy | Yours | |
| DNS for exjet.com | Yours | Point to Vercel, check HTTPS |

## 11. Performance and accessibility

| Item | Status | Note |
|---|---|---|
| Phone 390 and desktop 1366 | Done | No sideways scroll on public pages |
| Lighthouse on the preview | In progress | Speed, accessibility, SEO scores |
| Keyboard and screen reader pass | In progress | |
