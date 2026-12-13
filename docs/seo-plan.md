# exjet.com SEO and AI search plan

Staging, Dec 13 2026. Nothing here is live until PR #80 is merged and deployed.

## 1. Keyword map

One page owns each search intent. Articles support the page and link to it.

| Page | Primary search | Supporting searches | Guide |
|---|---|---|---|
| /private-jet-charter | private jet charter | charter a private jet, private jet rental | How private jet charter pricing works |
| /empty-legs | empty leg flights | empty leg private jet, one way private jet | Empty leg flights: how they work |
| /dry-lease | aircraft dry lease | business jet dry lease, dry lease vs wet lease | What is a dry lease |
| /fractional | fractional jet ownership | fractional private jet, fractional jet cost | How fractional jet ownership works |
| /membership | private jet membership | jet card alternative, jet card vs membership | Jet card vs membership vs on demand charter |
| /jets-for-sale | private jets for sale | pre owned business jet, buy a private jet | Buying a pre owned business jet |
| /routes/* | private jet [city] to [city] | [airport] private jet | Flying private out of Dallas |

## 2. What the research shows

Google Trends could not be read directly from this workspace. Published figures, with their limits:

| Signal | Source | Caveat |
|---|---|---|
| US charter demand up 27% in the year to Oct 2026 | Avinode via AIN, Oct 5 2026 | Demand requests, not searches |
| "Jet card membership" searches up 41% a year in the US | EpicEdits, 2026 | Agency page; series not stated |
| AI tools about 27% of private jet search activity | EpicEdits, 2026 | No stated method |
| Teterboro, Van Nuys and Miami lead US FBO searches | EpicEdits, 2026 | No stated method |

Direction to act on: membership and jet card comparisons, fractional, empty legs, and answers written for AI search. Confirm volumes in Google Trends and Search Console once exjet.com is verified.

## 3. Done on staging

- Keyword titles and descriptions on Dry lease, Fractional and Empty legs.
- Service and breadcrumb JSON-LD on the short service pages.
- Article, FAQ and breadcrumb JSON-LD on every article; dateModified and article section.
- "In short" answer at the top of new articles, for readers and AI answer engines.
- Visible published and updated dates.
- Four new articles, one per service without a guide: empty legs, dry lease, fractional, jet card vs membership.
- Guide link from each short service page to its article.
- llms-full.txt with every article in full, linked from llms.txt.
- Sitemap includes all six services, articles and routes. Previews are never indexed.
- Home page shows the three newest articles.

## 4. GEO: AI search readiness

| Item | Status |
|---|---|
| Direct answer first in each article | Done for new articles |
| FAQ blocks with schema | Done |
| llms.txt and llms-full.txt | Done |
| Organization entity consistent: name, city, contact | Done |
| AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended) | All allowed today. EXJET decides on training crawlers |
| Third party mentions: press, directories, reviews | EXJET, over time |
| Refresh cornerstone articles each quarter, update the date | EXJET, quarterly |

## 5. Next articles (proposed, not written)

| Title | Supports | Why now |
|---|---|---|
| Flying private to Aspen: airport, winter rules, timing | /private-jet-charter | Ski season, Dec to Mar |
| Teterboro, Westchester or Morristown | /routes | Top US FBO searches |
| Federal excise tax on private jet charter | /private-jet-charter | High intent pricing question |
| Midsize or super midsize: which to charter | /categories | Category choice drives cost |
| Pre buy inspection: what to check | /jets-for-sale | Acquisition intent |
| Flying private with pets | /private-jet-charter | Common question in AI answers |

One article every two weeks keeps the section current.

## 6. Measure

- Google Search Console and Bing Webmaster Tools: impressions, clicks, queries per page.
- Analytics: visits referred by AI tools (chatgpt.com, perplexity.ai, claude.ai, gemini.google.com).
- Monthly: ask the main AI assistants the six primary searches and note whether EXJET is cited.
