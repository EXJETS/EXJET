# EXJET brand rules

Built from EXJET's own identity (Dec 14 2026): the wide extended EXJET wordmark set in
Michroma, white on navy `#06213E`, with silver `#C7CCD2` for premium accents.
Audience: executives who fly privately. Register: an investment bank, an airframe maker
and an aircraft management firm, powerful, quiet, exact, accountable. Feel references are for mood
only; use no other company's names, marks, imagery or layouts.

Feel references (mood only): Goldman Sachs, Morgan Stanley, Lazard, Amex, NetJets,
Gulfstream, Executive Jet Management. From an investment bank EXJET takes restraint:
navy and white, generous whitespace, sharp hierarchy, few colours, short confident copy. From an aircraft manager EXJET takes operational plainness: who operates the
flight, under which certificate, and what was checked, stated in one line.

## 1. Voice
- Address members by title and surname. Say Aircraft, Member, Operator, Flight.
- Exact times, places and totals: `9:00 AM CST`, `Teterboro (TEB)`, `$39,600 total`.
- No exclamation marks, slang or emoji. No deal, cheap, discount, hype or vague time.
- Mark samples, estimates and sandbox as such. Slogan: Global Access, On-Demand.™

## 2. Tone
| Moment | Tone |
|---|---|
| Booking | Calm and precise; route, time, total, one action |
| Waiting on quotes | Reassuring, factual |
| Confirmed | Brief |
| Delay or problem | Direct, accountable: what changed, why, what EXJET did |
| Money | Exact; totals say what they cover |
| Legal and safety | Formal |

## 3. Colors (`src/app/globals.css`)
| Token | Hex | Use |
|---|---|---|
| ink / navy | `#06213E` | Header, footer, wordmark ground, primary buttons, headings |
| night | `#041A31` | Hero grounds behind photography |
| navy-700 | `#123862` | Hover |
| white / mist / platinum | `#FFFFFF` `#F4F5F7` `#E4E6E9` | Page, panels, hairlines |
| silver / metal / palladium | `#C7CCD2` `#A9AFB7` `#858C97` | Wordmark on the card, rules, small caps on navy, placeholders |
| graphite / charcoal | `#5D6672` `#26303F` | Secondary and body text |
| live / ok | `#16A34A` `#16794A` | Live status; approved, landed |
| depart | `#FFC72C` | Departure and arrival codes only |
| warn / bad | `#8F6200` `#B3261E` | Pending; problems |
| flight | `#2558E6` | Focus ring and progress only |

About 60 white, 30 navy, 7 silver, 3 status. No decorative gradients or textures.

## 4. Font
Michroma (OFL, single weight) for the wordmark, display headings and small caps only:
Display 50 desktop / 25 phone, Title 1 40 / 24, Title 2 30 / 20, Caps 10 tracked 0.22em.
Never below 10 px, never for body text or figures, tracking 0.01em on headings.
Inter (OFL) for everything read and every figure: Figure 52/300 tabular, Title 3 17/600,
Body 15/400, Small 13/400.

## 5. Icons and assets
- Logo weight (Dec 20 2026, EXJET's request): the wordmark carries a same colour stroke of
  2.6 percent of cap height, so stems are about 21 percent heavier. Letterforms and spacing unchanged.
- Logo: the EXJET wordmark, Michroma outlines tracked 0.188 em, from the supplied files
  only (`public/brand/exjet-wordmark*.svg`, `BrandMark.tsx`). White on navy, navy on
  white, silver on the member card. Never retype, re-space, recolor, stretch or add effects.
- Clear space: the wordmark's cap height on every side. Minimum cap height 10 px.
- Icons: `exjet-icon.svg` and the app icons are the wordmark centred on navy at 66 percent
  width, as on the social profile pictures. Social card: `exjet-og.jpg`.
- Icons: Lucide only, 1.5 px stroke, 20 to 24 px, navy or graphite, with a label.

## 6. Graphic design
- Photography: aircraft and cabins in quiet light; an aircraft shows only its own
  maker's type; no stock people or filters; samples labelled.
- Layout: navy header and footer, generous white space, 8 px grid, one primary action per screen.
- Cards: white, 1 px platinum hairline, 4 px corners, flat. Buttons 3 px corners.
- Data: tabular figures, hairline ledger rows, light large totals, yellow airport pills.
- Motion: 150 to 220 ms ease out, fades and short slides, respect reduced motion.

## Corporate identity applied to the site (Dec 15 2026)

Source: the EXJET corporate identity set (Dec 14 2026). The site now follows it:

- Lockup: EXJET over GLOBAL ACCESS ON-DEMAND™, no rule, both lines one width W so the tagline is centred under EXJET. X = 0.127 W, gap 0.5 X, tagline cap 0.24 X, TM hangs outside W. Drawn as outlines by `scripts/brand/build-lockup.py` into `src/components/brand/lockup-data.ts`; use `<ExjetLockup>` (header 140 px phone, 200 px desktop; footer 196 px centred phone, 232 px desktop; sign in panel 300 px).
- Colors: navy #06213E, white, platinum #D5D9DF, silver #9BA6B3 (tagline on navy), ink #344054, hairline #E1E4E8, rule #C7CCD2, panel #F3F4F6.
- Type: Michroma for the lockup, the hero slogan and short labels, in capitals with wide tracking. Inter SemiBold for headings, names and totals; Inter Medium for tracked captions (form labels, card captions, footer column titles); Inter Regular for text.
- Spacing: 4 px steps, the screen version of the 1/16 in unit.
- Chevron: retired Dec 18 2026. Favicon, app icons, Safari pinned tab and the social card now carry the Michroma wordmark, built by `scripts/brand/build-icons.mjs`.
