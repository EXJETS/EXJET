import { moreArticles } from "./articles-more";
import { importedArticles } from "./articles-imported";
/** Text may hold [label](url) links and **bold**; the article page renders them. */
export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "quote"; text: string };

export type Article = {
  slug: string;
  title: string;
  description: string; // 140 to 160 chars, for meta description
  category: "Guides" | "Aircraft" | "Ownership" | "Industry" | "Destinations" | "Membership" | "Safety" | "Costs";
  /** Topic cluster for internal linking, e.g. "Cost" or "Passenger experience". */
  cluster?: string;
  /** Sources the article's facts rest on, shown under the article and cited in structured data. */
  sources?: { title: string; url: string }[];
  readMinutes: number;
  publishedAt: string; // YYYY-MM-DD
  /** Last substantive review, YYYY-MM-DD. Shown on the page and in structured data. */
  updatedAt?: string;
  /** The direct answer in one or two sentences, shown first for readers and AI search. */
  summary?: string;
  keywords: string[];
  body: Block[];
  faq: { q: string; a: string }[];
};

export const articles: Article[] = [
  {
    slug: "how-private-jet-charter-pricing-works",
    title: "How Private Jet Charter Pricing Works",
    description:
      "A clear breakdown of private jet charter pricing: hourly rates, positioning, the 7.5 percent federal excise tax, segment fees, crew overnights and de icing.",
    category: "Guides",
    readMinutes: 5,
    publishedAt: "2026-10-06",
    keywords: [
      "private jet charter cost",
      "charter pricing",
      "federal excise tax charter",
      "positioning fee",
      "segment fee",
      "crew overnight fee",
    ],
    body: [
      {
        type: "p",
        text: "A private jet charter quote can look simple at first glance: one number for one trip. Behind that number sits a set of costs that every operator calculates in roughly the same way. Understanding those pieces makes it much easier to compare quotes, spot what is missing, and choose the right aircraft for the trip.",
      },
      { type: "h2", text: "The hourly rate is the starting point" },
      {
        type: "p",
        text: "Most charter pricing begins with an hourly rate for the aircraft. That rate covers the aircraft itself, its crew, fuel at a baseline price, maintenance reserves and the operator's overhead. Rates rise with cabin size and performance, so a light jet costs far less per hour than a heavy jet or an ultra long range aircraft.",
      },
      {
        type: "p",
        text: "Operators bill flight time, not just the time you spend in the cabin. Many quote in occupied hours plus any unoccupied hours needed to move the aircraft. Some apply a daily minimum, often expressed as a minimum number of billable hours per day, which matters most on short trips.",
      },
      { type: "h2", text: "Positioning and repositioning" },
      {
        type: "p",
        text: "If the aircraft is not based where your trip begins, it has to fly there first. That flight is called positioning, and many operators bill it at the same hourly rate as the occupied flight. EXJET charges repositioning at 25% to 75% off the occupied hourly rate, or at cost, shown on the quote. On a one way trip, the aircraft may also need to fly home afterward, which is called repositioning. These positioning flights are often the single largest reason two quotes for the same route differ.",
      },
      {
        type: "p",
        text: "This is why choosing an aircraft based near your departure airport can lower the total cost even if its hourly rate is slightly higher. A good marketplace shows you aircraft by base location so you can weigh that trade off directly.",
      },
      { type: "h2", text: "Taxes and government fees" },
      {
        type: "p",
        text: "Charter flights within the United States are subject to the federal excise tax on air transportation, currently 7.5 percent of the taxable amount. In addition, a domestic segment fee is charged per passenger for each flight segment. The segment fee is adjusted annually for inflation. Flights to and from international destinations are generally subject to per passenger international arrival and departure taxes instead, with specific rules for certain nearby destinations and for Alaska and Hawaii.",
      },
      {
        type: "p",
        text: "These are pass through charges set by law, not operator profit. A complete quote should show them clearly rather than leaving them to the final invoice.",
      },
      { type: "h2", text: "Common additional charges" },
      {
        type: "p",
        text: "Beyond flight time and taxes, several costs depend on the details of your itinerary. They are normal and legitimate, but they should be disclosed up front.",
      },
      {
        type: "ul",
        items: [
          "Crew overnight fees cover hotel, meals and per diem when the crew stays away from base, typically charged per night.",
          "Waiting day or standby fees apply when the aircraft stays with you for a multi day trip and does not fly every day.",
          "Landing and parking fees are charged by airports and vary widely, with busy business aviation airports costing more.",
          "Fixed base operator handling and facility fees cover ground services at the private terminal.",
          "De icing is billed at actual cost and can be significant on large aircraft in cold weather.",
          "Catering is priced per order and ranges from light snacks to full meals sourced from a caterer.",
          "Fuel surcharges may apply when fuel prices move above the level assumed in the hourly rate.",
          "International trips may add handling agents, permits, customs fees and overflight charges.",
        ],
      },
      { type: "h2", text: "Why quotes for the same trip differ" },
      {
        type: "p",
        text: "Two operators can quote the same route with the same category of jet and still land far apart. The usual reasons are aircraft location, how each operator treats positioning, whether a daily minimum applies, crew duty limits that force an extra crew or an overnight, and whether fees are included or listed as estimates. Peak travel days also carry higher demand, which reduces availability and can raise rates.",
      },
      {
        type: "quote",
        text: "The most useful question to ask about any charter quote is simple: is this the all in price, or will more charges appear after the trip.",
      },
      { type: "h2", text: "How to read a quote with confidence" },
      {
        type: "p",
        text: "Look for the aircraft type and year, the operator's name and certificate, the occupied and unoccupied flight time for each leg, the tax lines, and a clear list of estimated variable costs. Check the cancellation terms and when payment is due. On a marketplace such as EXJET, quotes come from FAA certificated Part 135 operators, and the operator that holds operational control for your flight is identified so you know exactly who is flying you.",
      },
      {
        type: "p",
        text: "Once you know how the pieces fit together, comparing charter options becomes a matter of matching the right aircraft and the right base to your schedule, rather than guessing at a single number.",
      },
    ],
    faq: [
      {
        q: "Is the 7.5 percent federal excise tax included in a charter quote?",
        a: "It should be shown as its own line on a complete quote. The tax applies to taxable domestic air transportation, and a per passenger segment fee is added for each domestic flight segment.",
      },
      {
        q: "What is a positioning fee in private jet charter?",
        a: "It is the cost of flying the aircraft empty from its base to your departure airport, and sometimes back again after a one way trip. It is usually billed at the aircraft's hourly rate.",
      },
      {
        q: "Why do crew overnight fees appear on multi day trips?",
        a: "When the crew stays away from base with the aircraft, the operator pays for hotel rooms, meals and per diem. These costs are passed on as a nightly crew fee.",
      },
    ],
  },
  {
    slug: "choosing-the-right-private-jet-category",
    title: "Choosing the Right Private Jet Category",
    description:
      "Light, midsize, super midsize, heavy, ultra long range or VIP airliner: how private jet categories compare on seats, range and comfort, and how to choose well.",
    category: "Aircraft",
    readMinutes: 4,
    publishedAt: "2026-10-13",
    keywords: [
      "private jet categories",
      "light jet vs midsize jet",
      "super midsize jet",
      "heavy jet charter",
      "ultra long range jet",
      "VIP airliner charter",
    ],
    body: [
      {
        type: "p",
        text: "Private jets are grouped into categories that describe cabin size, range and typical passenger count. Choosing the right category is the single biggest decision in a charter, because it drives both comfort and cost. The goal is the smallest aircraft that flies your trip nonstop, carries your group and bags comfortably, and fits the airports you need.",
      },
      { type: "h2", text: "Light jets" },
      {
        type: "p",
        text: "Light jets typically seat four to seven passengers and are best for trips of roughly one to three hours. Cabins are compact, usually without a standing height aisle, and baggage space is limited. Their strength is efficiency and access to shorter runways at smaller airports. Very light jets sit at the low end of this group with even smaller cabins and shorter range.",
      },
      { type: "h2", text: "Midsize jets" },
      {
        type: "p",
        text: "Midsize jets usually seat seven to nine passengers and handle trips of around three to four hours nonstop. Many offer a cabin where most adults can move around more comfortably, plus an enclosed lavatory and more baggage room. They are a strong fit for regional business travel and many domestic routes.",
      },
      { type: "h2", text: "Super midsize jets" },
      {
        type: "p",
        text: "Super midsize jets generally seat eight to ten passengers in a wide, stand up cabin with a flat floor on many models. With range for most coast to coast flights, they are a popular balance of comfort, speed and cost. For transcontinental business trips, this category is often the default choice.",
      },
      { type: "h2", text: "Heavy jets" },
      {
        type: "p",
        text: "Heavy jets, sometimes called large cabin jets, typically seat ten to sixteen passengers and offer multiple cabin zones, full galleys and room for sleeping. They fly long domestic routes with ease and many can reach Europe or South America from the eastern United States with one stop or none.",
      },
      { type: "h2", text: "Ultra long range jets" },
      {
        type: "p",
        text: "Ultra long range jets are the flagship business aircraft, designed to connect distant city pairs nonstop, such as the United States to Asia or the Middle East. They usually seat twelve to nineteen passengers with separate living, dining and sleeping areas, and they carry crew rest facilities for very long flights.",
      },
      { type: "h2", text: "VIP airliners" },
      {
        type: "p",
        text: "VIP airliners are converted narrow body or wide body airliners with custom interiors. They suit large delegations, sports teams, entertainment tours and government travel. Seating ranges from a few dozen passengers in a bespoke layout to well over a hundred in a premium configuration. They require larger airports and more planning.",
      },
      { type: "h2", text: "How to choose" },
      {
        type: "ul",
        items: [
          "Count passengers honestly and leave a seat or two of margin for comfort on longer flights.",
          "Estimate baggage, including golf bags, skis or equipment, which can rule out smaller cabins.",
          "Check the longest leg and allow for headwinds, especially westbound in winter.",
          "Confirm runway length and airport restrictions at both ends, particularly at mountain or island airports.",
          "Decide how much cabin height, lavatory privacy and galley service matter for the length of the trip.",
        ],
      },
      {
        type: "p",
        text: "A common mistake is choosing a larger aircraft than the trip requires. Another is choosing a smaller one that needs a fuel stop, which adds time and can erase any savings. When a light jet would need to stop and a midsize can fly nonstop, the larger aircraft is often the better value.",
      },
      {
        type: "quote",
        text: "The right category is the smallest aircraft that flies the mission nonstop and keeps every passenger comfortable.",
      },
      { type: "h2", text: "Turboprops and helicopters" },
      {
        type: "p",
        text: "For short trips, turboprops can be very efficient and reach short or unpaved runways that jets cannot. Helicopters solve a different problem, connecting city centers with nearby airports or resorts. Both are worth considering for the right mission, and a marketplace that shows several categories side by side makes those comparisons easier.",
      },
      { type: "h2", text: "Model and year still matter" },
      {
        type: "p",
        text: "Categories are a starting point, not the whole answer. Within any category, aircraft differ in cabin width, seat comfort, noise, connectivity and range. A newer model may fly farther with the same passenger count, while an older airframe with a refreshed interior can offer excellent value. When you compare quotes, look at the specific model, the year of manufacture and the date of the last interior refurbishment so you know exactly what you are booking.",
      },
    ],
    faq: [
      {
        q: "How many passengers does a light jet seat?",
        a: "Light jets typically seat four to seven passengers. Actual capacity depends on the model and the seating layout chosen by the operator.",
      },
      {
        q: "Can a super midsize jet fly coast to coast nonstop?",
        a: "Most super midsize jets can fly typical United States coast to coast routes nonstop, though strong winter headwinds and full loads can affect westbound legs.",
      },
      {
        q: "When does a heavy jet make sense over a super midsize?",
        a: "A heavy jet makes sense for larger groups, long flights where sleeping space matters, intercontinental trips, or when you want separate cabin zones for work and rest.",
      },
    ],
  },
  {
    slug: "one-way-round-trip-and-multi-leg-charter-explained",
    title: "One Way, Round Trip and Multi Leg Charter Explained",
    description:
      "How one way, round trip and multi leg private jet charters are priced, and how empty repositioning, crew duty limits and waiting days shape the total cost.",
    category: "Guides",
    readMinutes: 4,
    publishedAt: "2026-10-20",
    keywords: [
      "one way private jet",
      "round trip charter",
      "multi leg charter",
      "positioning flight",
      "crew duty time",
      "waiting day fee",
    ],
    body: [
      {
        type: "p",
        text: "The shape of your itinerary has as much effect on charter cost as the aircraft you choose. A one way flight, a round trip and a multi leg tour can use the same jet and produce very different quotes. The reason is how the aircraft and crew get to you, wait for you and return home.",
      },
      { type: "h2", text: "One way charter" },
      {
        type: "p",
        text: "On a one way charter you pay for the flight you take, plus any positioning needed to bring the aircraft to your departure airport and, in many cases, the repositioning flight that returns it to base. If the jet is based at your departure airport, you may effectively pay for a round trip: your occupied leg out and a positioning flight home. On a domestic one way, EXJET uses floating fleet aircraft, so you pay the occupied hours plus at most 1 hour of repositioning, depending on the departure airport and route, charged at 25% to 75% off the occupied hourly rate, or at cost, and shown on the quote before you approve. International trips are priced as round trips, unless a foreign operator with a jet based there can fly it.",
      },
      {
        type: "p",
        text: "One way pricing improves when an aircraft is based near your destination, or when the operator already has a reason to fly the return leg. That return flight is sometimes offered to another traveler as a confirmed one way, at a lower price.",
      },
      { type: "h2", text: "Round trip charter" },
      {
        type: "p",
        text: "On a round trip, the aircraft flies you out and brings you back. What happens in between matters. For a same day or next day return, the aircraft and crew usually wait at your destination, and you pay crew overnight fees and possibly a daily minimum. For a longer stay, it is often cheaper for the aircraft to fly home empty and come back for you, which turns one trip into two pairs of flights.",
      },
      {
        type: "p",
        text: "Operators compare the cost of waiting against the cost of two extra positioning flights and quote whichever is lower, or present both options so you can choose.",
      },
      { type: "h2", text: "Multi leg charter" },
      {
        type: "p",
        text: "Multi leg trips link several cities, such as a roadshow, a site tour or a holiday with several stops. They are typically priced on total flight time plus overnights and waiting days. Because the aircraft stays with you, positioning happens only at the start and end, which can make multi leg trips efficient per hour flown.",
      },
      { type: "h2", text: "Crew duty limits shape the schedule" },
      {
        type: "p",
        text: "Part 135 operators must follow federal flight and duty time rules that limit how long a crew can be on duty and how much rest it needs. A long day with early departures, long ground waits and late returns can exceed those limits. When that happens, the operator may need a second crew, an overnight, or a later start the next day.",
      },
      {
        type: "ul",
        items: [
          "A very early departure after a late arrival may not leave enough rest time for the crew.",
          "Long waits on the ground still count toward the crew's duty day.",
          "Ultra long flights may require an augmented crew with an additional pilot.",
          "Last minute changes can push a trip past duty limits even if the flying time is short.",
        ],
      },
      { type: "h2", text: "Waiting days and standby" },
      {
        type: "p",
        text: "When the aircraft stays with you but does not fly on a given day, many operators charge a waiting day fee or apply a daily minimum. Crew hotel and per diem continue as well. These fees are reasonable compensation for an aircraft that could otherwise be flying another trip, and they should appear in the quote rather than on the invoice.",
      },
      {
        type: "quote",
        text: "Tell the operator your real schedule and flexibility. Small changes in timing can remove an overnight or a positioning flight entirely.",
      },
      { type: "h2", text: "Practical tips" },
      {
        type: "ul",
        items: [
          "Ask for both a wait and a return empty option on round trips longer than a day or two.",
          "Consider aircraft based near your destination for one way trips.",
          "Build realistic ground times into multi leg schedules to avoid crew duty problems.",
          "Confirm how daily minimums apply on days with short flights.",
        ],
      },
      {
        type: "p",
        text: "A clear, complete itinerary at the request stage lets operators quote accurately. On EXJET, requests go to FAA certificated Part 135 operators who hold operational control, and each quote lists the legs, empty positioning and variable fees so different itinerary shapes can be compared fairly.",
      },
    ],
    faq: [
      {
        q: "Why is a one way private jet flight sometimes priced like a round trip?",
        a: "If the aircraft must fly back to its base empty after your flight, the operator may include that repositioning time in the price, so the total can resemble a round trip. On a domestic one way, EXJET uses floating fleet aircraft and bills at most 1 hour of repositioning, depending on the departure airport and route, at 25% to 75% off the occupied hourly rate, or at cost. International trips are priced as round trips, unless a foreign operator with a jet based there can fly it.",
      },
      {
        q: "Is it cheaper for the jet to wait or fly home during a round trip?",
        a: "For short stays, waiting is usually cheaper. For stays of several days, two positioning flights can cost less than waiting days and crew overnights. Ask for both options.",
      },
      {
        q: "What are crew duty limits in charter?",
        a: "They are federal rules that cap how long Part 135 crews can be on duty and require minimum rest. They can affect departure times, overnights and the need for extra crew.",
      },
    ],
  },
  {
    slug: "charter-vs-fractional-vs-dry-lease-vs-ownership",
    title: "Charter vs Fractional vs Dry Lease vs Full Ownership",
    description:
      "Compare private jet charter, fractional ownership, dry leasing and full ownership by annual flight hours, cost structure, control and commitment.",
    category: "Ownership",
    readMinutes: 5,
    publishedAt: "2026-10-27",
    keywords: [
      "charter vs fractional",
      "jet card vs charter",
      "dry lease aircraft",
      "private jet ownership cost",
      "fractional ownership hours",
      "how many hours to own a jet",
    ],
    body: [
      {
        type: "p",
        text: "There is no single best way to fly privately. The right model depends mostly on how many hours you fly each year, how predictable your schedule is, and how much control and commitment you want. Here is how the main options compare.",
      },
      { type: "h2", text: "On demand charter" },
      {
        type: "p",
        text: "With on demand charter, you book a specific aircraft for a specific trip and pay only for that trip. There is no capital outlay, no long term contract and no ownership risk. You choose a different aircraft for each mission, from a light jet for a short hop to a heavy jet for an international trip.",
      },
      {
        type: "p",
        text: "The trade off is variability. Prices and availability move with demand, and peak days can be tight. Charter is usually the most efficient choice for people flying up to roughly fifty hours a year, and it remains useful for higher volume flyers who want flexibility across aircraft types.",
      },
      { type: "h2", text: "Jet cards and memberships" },
      {
        type: "p",
        text: "Jet cards and membership programs sit between charter and ownership. You prepay or commit to a block of hours or a deposit in exchange for fixed or capped hourly rates, guaranteed availability on most days, and simpler billing. Terms vary widely, including peak day surcharges, minimum flight times and callout windows, so the details deserve close reading.",
      },
      { type: "h2", text: "Fractional ownership" },
      {
        type: "p",
        text: "Fractional ownership means buying a share of a specific aircraft, for example one sixteenth, which typically corresponds to around fifty flight hours per year. You pay an acquisition cost for the share, a monthly management fee and an hourly rate when you fly. The program provides crews, maintenance and guaranteed availability with short notice.",
      },
      {
        type: "p",
        text: "Fractional ownership is commonly considered for roughly fifty to two hundred hours a year. Contracts run for several years, and the share is sold back at the end at a value tied to the aircraft's market price, so depreciation is part of the cost.",
      },
      { type: "h2", text: "Dry lease" },
      {
        type: "p",
        text: "A dry lease provides an aircraft without crew. The lessee takes operational control and is responsible for crew, maintenance oversight and compliance, usually operating under Part 91 for their own travel. Dry leases are used by companies with their own flight departments and by owners structuring aircraft between related entities.",
      },
      {
        type: "p",
        text: "Dry leases must be structured carefully. A dry lease paired with a crew supplied by the lessor can become illegal charter if the arrangement effectively sells transportation without a Part 135 certificate. Aviation counsel should review any lease of this kind.",
      },
      { type: "h2", text: "Full ownership" },
      {
        type: "p",
        text: "Full ownership gives complete control over the aircraft, its interior, its schedule and its availability. It also brings the full cost: acquisition, crew salaries, hangar, insurance, maintenance programs, training, management fees and depreciation. Many owners place their aircraft with a management company and allow it to be chartered under that company's certificate to offset part of the cost.",
      },
      {
        type: "p",
        text: "Full ownership often starts to make sense somewhere above two hundred hours a year, or when control, privacy or a specific mission requirement outweighs cost.",
      },
      { type: "h2", text: "A simple way to compare" },
      {
        type: "ul",
        items: [
          "Under about 50 hours a year: on demand charter or a jet card usually fits best.",
          "About 50 to 200 hours a year: jet cards, memberships or fractional ownership become worth modeling.",
          "Above about 200 hours a year: whole aircraft ownership or a long term lease may be justified.",
          "Highly variable missions: charter offers access to the right aircraft for each trip.",
          "Strict privacy or a unique mission: ownership offers the most control.",
        ],
      },
      {
        type: "quote",
        text: "Hours flown are the starting point, not the answer. Predictability, mission variety and appetite for commitment matter just as much.",
      },
      {
        type: "p",
        text: "Before committing, model three years of expected flying under each option, including taxes, fees, depreciation and the cost of trips that fall outside your plan. Many experienced flyers combine models, for example a fractional share for routine trips and charter for larger groups or long range missions. A marketplace makes that combination practical by putting certificated operators and multiple aircraft categories in one place.",
      },
    ],
    faq: [
      {
        q: "How many hours do you need to fly to justify owning a jet?",
        a: "A commonly cited threshold is around 200 hours a year, though the answer depends on aircraft type, charter revenue, tax position and how much control you want.",
      },
      {
        q: "Is fractional ownership cheaper than charter?",
        a: "For frequent flyers with predictable schedules it can be more economical, but it carries upfront cost, monthly fees, depreciation and multiyear commitments. Low volume flyers usually pay less with charter.",
      },
      {
        q: "Can I charter an aircraft on a dry lease?",
        a: "A dry lease transfers operational control to the lessee for their own use. Selling flights to others requires a Part 135 certificate, so a dry lease is not a substitute for charter.",
      },
    ],
  },
  {
    slug: "what-is-acmi-wet-lease",
    title: "What Is ACMI and Who Uses a Wet Lease",
    description:
      "ACMI, or wet leasing, provides aircraft, crew, maintenance and insurance from one provider. Learn how it works, what the lessee pays and who uses it and why.",
    category: "Industry",
    readMinutes: 4,
    publishedAt: "2026-11-03",
    keywords: [
      "ACMI lease",
      "wet lease aircraft",
      "ACMI meaning",
      "damp lease",
      "aircraft capacity lease",
      "wet lease vs dry lease",
    ],
    body: [
      {
        type: "p",
        text: "ACMI stands for aircraft, crew, maintenance and insurance. It describes a wet lease, in which one company provides a fully crewed and maintained aircraft to another company for a period of time. It is one of the most flexible tools in commercial aviation, used to add capacity quickly without buying aircraft or hiring crews.",
      },
      { type: "h2", text: "How an ACMI lease works" },
      {
        type: "p",
        text: "In a typical ACMI arrangement, the lessor supplies the aircraft, the flight crew, maintenance and hull and liability insurance. The lessor generally keeps operational control and flies under its own air operator certificate. The lessee handles the commercial side: it sells the seats or cargo space, sets the schedule and pays the variable operating costs.",
      },
      {
        type: "ul",
        items: [
          "Lessor provides: aircraft, cockpit crew and often cabin crew, maintenance, and insurance.",
          "Lessee usually pays: fuel, landing and navigation fees, ground handling, catering, crew travel and accommodation.",
          "Pricing is usually per block hour, with a guaranteed minimum number of hours per month.",
          "Terms range from a few days to several years.",
        ],
      },
      { type: "h2", text: "Wet, damp and dry leases" },
      {
        type: "p",
        text: "The terms describe how much the lessor provides. A wet lease includes the aircraft and a full crew. A damp lease usually includes the cockpit crew while the lessee provides the cabin crew. A dry lease provides only the aircraft, and the lessee supplies crew, maintenance and insurance and takes operational control. Each structure shifts responsibility and cost differently.",
      },
      { type: "h2", text: "Who uses ACMI" },
      {
        type: "p",
        text: "ACMI is common wherever demand rises faster than an operator can add its own aircraft, or where a need is temporary or seasonal.",
      },
      {
        type: "ul",
        items: [
          "Airlines covering summer peaks, holiday demand or pilgrimage seasons.",
          "Airlines replacing aircraft grounded for maintenance or awaiting delivery.",
          "Carriers testing a new route before committing their own fleet.",
          "Cargo airlines and logistics companies adding freighter capacity.",
          "Tour operators running seasonal programs.",
          "Sports teams, entertainment tours and governments needing dedicated aircraft.",
        ],
      },
      { type: "h2", text: "ACMI compared with charter" },
      {
        type: "p",
        text: "ACMI and charter both use another company's aircraft, but they solve different problems. Charter sells a trip or a series of trips to a customer, usually with all costs bundled into the price. ACMI provides capacity to an airline or similar business that sells its own product and manages its own commercial operation. In business aviation, the closest equivalent is a long term dedicated charter with a set monthly commitment.",
      },
      { type: "h2", text: "Regulatory considerations" },
      {
        type: "p",
        text: "Because wet leasing involves operational control and air operator certificates, it is closely regulated. In the United States, wet lease arrangements involving foreign carriers or aircraft require specific approvals, and aviation authorities in other regions have their own rules. Cabotage restrictions also limit which carriers can fly domestic routes in a given country. Contracts typically address safety standards, crew qualifications, maintenance responsibility, insurance limits and what happens if an aircraft is unavailable.",
      },
      {
        type: "quote",
        text: "ACMI buys flexibility. The lessee gains capacity in days or weeks instead of the months or years needed to acquire and crew its own aircraft.",
      },
      { type: "h2", text: "What to evaluate in an ACMI provider" },
      {
        type: "ul",
        items: [
          "Safety record, audit history and regulatory standing.",
          "Fleet age, configuration and fit for the intended routes.",
          "Crew availability and base locations.",
          "Minimum block hours and how unused hours are treated.",
          "Backup aircraft and remedies when an aircraft goes out of service.",
        ],
      },
      {
        type: "p",
        text: "For groups that need dedicated larger aircraft, such as a team charter or a corporate event, a marketplace can help compare certificated operators that offer VIP airliners and wet lease capacity alongside traditional business jets.",
      },
      { type: "h2", text: "The economics in brief" },
      {
        type: "p",
        text: "For the lessee, the appeal of ACMI is that fixed costs stay with the lessor. There is no aircraft purchase, no crew hiring and no long training pipeline. The trade off is that the block hour rate includes the lessor's margin and its own fixed costs, so ACMI is usually more expensive per hour than operating an owned or dry leased aircraft over the long term. That is why it is most valuable for temporary, seasonal or uncertain demand, and why minimum hour guarantees are central to every negotiation.",
      },
    ],
    faq: [
      {
        q: "What does ACMI stand for in aviation?",
        a: "ACMI stands for aircraft, crew, maintenance and insurance, the four elements the lessor provides in a wet lease.",
      },
      {
        q: "Who holds operational control in an ACMI lease?",
        a: "In a typical ACMI wet lease, the lessor keeps operational control and operates the flights under its own air operator certificate.",
      },
      {
        q: "What is the difference between a wet lease and a dry lease?",
        a: "A wet lease includes the aircraft with crew, maintenance and insurance. A dry lease provides only the aircraft, and the lessee supplies everything else and takes operational control.",
      },
    ],
  },
  {
    slug: "how-to-verify-a-charter-operator",
    title: "How to Verify a Private Jet Charter Operator",
    description:
      "Check a charter operator before you fly: FAA Part 135 certificates, operations specifications, third party safety audits, insurance and who is responsible.",
    category: "Guides",
    readMinutes: 5,
    publishedAt: "2026-11-10",
    keywords: [
      "Part 135 operator",
      "verify charter operator",
      "ARGUS rating",
      "WYVERN Wingman",
      "illegal charter",
      "charter broker vs operator",
    ],
    body: [
      {
        type: "p",
        text: "Every legitimate private jet charter flight in the United States is operated by a company that holds an FAA certificate to carry passengers for hire. Knowing how to confirm that, and what else to check, protects you from illegal charter and gives you confidence in who is flying you.",
      },
      { type: "h2", text: "Start with the Part 135 certificate" },
      {
        type: "p",
        text: "On demand charter operators are certificated under Part 135 of the Federal Aviation Regulations. The certificate allows the operator to carry passengers for compensation under rules that cover pilot training, duty and rest, maintenance, and operational procedures that are stricter than those for private flying under Part 91.",
      },
      {
        type: "p",
        text: "Each certificate holder has operations specifications that list the specific aircraft it is authorized to use. Ask for the operator's legal name and certificate number, and confirm that the aircraft quoted for your trip is listed on that certificate. The FAA can confirm whether a certificate is active.",
      },
      { type: "h2", text: "Understand operational control" },
      {
        type: "p",
        text: "Operational control means the authority over initiating, conducting and ending a flight. For a charter flight, the Part 135 certificate holder must have it. That operator is responsible for the crew, the aircraft's airworthiness and the decision to fly. If no one can clearly tell you which certificated operator holds operational control, treat that as a warning sign.",
      },
      { type: "h2", text: "Signs of illegal charter" },
      {
        type: "ul",
        items: [
          "No Part 135 certificate number is provided, or the aircraft is not on the operator's specifications.",
          "The flight is described as a private Part 91 trip even though you are paying for transportation.",
          "Pricing is described as cost sharing or a lease arranged for you on the day of travel.",
          "The price is far below every other quote for a comparable aircraft.",
        ],
      },
      { type: "h2", text: "Third party safety audits" },
      {
        type: "p",
        text: "Many operators go beyond FAA requirements and undergo independent safety audits. ARGUS and WYVERN are two well known auditing organizations in business aviation. Their programs review items such as safety management systems, pilot experience and training records, maintenance practices and the operator's regulatory history. Ratings or registrations are awarded for a period and must be renewed.",
      },
      {
        type: "p",
        text: "An audit rating is not a guarantee, and many safe operators choose not to participate. It is a useful extra signal, and you can ask an operator for the current status and date of any rating it cites.",
      },
      { type: "h2", text: "Insurance" },
      {
        type: "p",
        text: "Ask about liability coverage limits and request a certificate of insurance for your trip. Coverage should apply to the specific aircraft and the type of operation. Larger aircraft and larger groups generally warrant higher limits. Corporate travel departments often require specific minimums and may ask to be named as an additional insured.",
      },
      { type: "h2", text: "Operator, broker or marketplace" },
      {
        type: "p",
        text: "These three roles are often confused.",
      },
      {
        type: "ul",
        items: [
          "An operator holds the Part 135 certificate, employs the crews, maintains the aircraft and holds operational control.",
          "A broker arranges charter on behalf of a customer by sourcing an operator. United States rules require brokers to disclose that they are not the operator and to identify the operator.",
          "A marketplace is a technology platform that lets customers search, compare and book flights from certificated operators directly, with transparent information about each aircraft and operator.",
        ],
      },
      {
        type: "p",
        text: "EXJET is an air charter broker, not a direct air carrier or operator. Flights booked through EXJET are operated by FAA certificated Part 135 operators that hold operational control, and the operator for each flight is shown before you book.",
      },
      {
        type: "quote",
        text: "The question that matters most is simple: which certificated operator is flying this aircraft, and is this aircraft on its certificate.",
      },
      { type: "h2", text: "A short checklist" },
      {
        type: "ul",
        items: [
          "Operator legal name and Part 135 certificate number.",
          "Aircraft registration listed on that certificate.",
          "Current third party audit rating, if any, and its date.",
          "Certificate of insurance with appropriate limits.",
          "Written quote and terms naming the operator.",
        ],
      },
    ],
    faq: [
      {
        q: "How can I tell if a charter operator is legitimate?",
        a: "Ask for the operator's Part 135 certificate number and confirm the quoted aircraft is listed on its operations specifications. The FAA can confirm whether a certificate is active.",
      },
      {
        q: "What do ARGUS and WYVERN ratings mean?",
        a: "They are independent safety audit programs that review operators against standards beyond FAA minimums. A current rating is a useful extra signal but not a guarantee.",
      },
      {
        q: "Is EXJET a charter broker or an operator?",
        a: "EXJET is an air charter broker, not an operator. Flights are operated by FAA certificated Part 135 operators that hold operational control for each flight.",
      },
    ],
  },
  {
    slug: "buying-a-pre-owned-business-jet",
    title: "Buying a Pre Owned Business Jet: A Practical Guide",
    description:
      "The key steps in buying a pre owned business jet: letter of intent, pre buy inspection, records review, engine programs, title search, escrow and closing.",
    category: "Ownership",
    readMinutes: 5,
    publishedAt: "2026-11-17",
    keywords: [
      "buy pre owned jet",
      "pre buy inspection",
      "aircraft records review",
      "engine maintenance program",
      "aircraft escrow",
      "aircraft title search",
    ],
    body: [
      {
        type: "p",
        text: "A pre owned business jet can offer excellent value, but every aircraft carries its own history. The purchase process is designed to uncover that history before money changes hands. Here are the steps that matter most.",
      },
      { type: "h2", text: "Define the mission first" },
      {
        type: "p",
        text: "Start with how the aircraft will be used: typical trip length, number of passengers, airports, annual hours and budget for operation, not just acquisition. The mission narrows the field to a few models, and comparing serial numbers within those models is where the real work begins.",
      },
      { type: "h2", text: "Letter of intent and deposit" },
      {
        type: "p",
        text: "Once a candidate aircraft is identified, the buyer usually submits a letter of intent that sets out the price, the deposit, the inspection plan, the delivery conditions and the timeline. The deposit is commonly held by an independent aviation escrow agent rather than paid to the seller. A purchase agreement follows with fuller terms.",
      },
      { type: "h2", text: "The pre buy inspection" },
      {
        type: "p",
        text: "The pre buy inspection is the most important step. It is typically performed at a service center experienced with the model and chosen by the buyer. The scope is agreed in advance and often includes a review of scheduled maintenance status, detailed visual and system checks, borescope inspections of the engines and a test flight.",
      },
      {
        type: "p",
        text: "Findings are usually divided into airworthiness items, which the seller corrects at its cost, and discretionary items, which are negotiated. The purchase agreement should state clearly how each type is handled.",
      },
      { type: "h2", text: "Records tell the story" },
      {
        type: "p",
        text: "Complete maintenance records are central to value. Missing records can reduce an aircraft's value or make some buyers walk away entirely. A records review typically covers the following.",
      },
      {
        type: "ul",
        items: [
          "Logbooks for airframe, engines and auxiliary power unit, ideally continuous from new.",
          "Total time and total cycles on the airframe and engines.",
          "Compliance with airworthiness directives and service bulletins.",
          "Any damage history and the quality of the repairs.",
          "Major modifications, avionics upgrades and supporting approvals.",
          "Status of upcoming major inspections and their expected cost.",
        ],
      },
      { type: "h2", text: "Engine and maintenance programs" },
      {
        type: "p",
        text: "Many business jets are enrolled in hourly cost maintenance programs offered by engine manufacturers or independent providers. The owner pays a set amount per flight hour, and the program covers scheduled overhauls and many unscheduled events. An aircraft with engines enrolled and paid up can be worth considerably more, because the next owner avoids a large future bill. Confirm enrollment status, coverage level and whether the program transfers to the buyer.",
      },
      { type: "h2", text: "Title, liens and registration" },
      {
        type: "p",
        text: "A title search through the FAA aircraft registry identifies the current owner and any recorded liens. For many jets, interests are also registered on the International Registry under the Cape Town Convention. Liens must be released at closing, and the escrow agent coordinates releases, the bill of sale and the new registration.",
      },
      { type: "h2", text: "Closing and delivery" },
      {
        type: "p",
        text: "At closing, funds move from escrow to the seller, the bill of sale is filed, and the aircraft is delivered. Delivery location can affect sales or use tax, so buyers often coordinate closing with tax counsel. Insurance and crew must be in place before the aircraft flies under new ownership.",
      },
      {
        type: "quote",
        text: "A thorough pre buy inspection and records review cost far less than the surprises they prevent.",
      },
      { type: "h2", text: "Build the right team" },
      {
        type: "ul",
        items: [
          "An acquisition advisor or technical representative who knows the model.",
          "An aviation attorney for the agreement, structure and regulatory questions.",
          "A tax advisor for sales tax, depreciation and ownership structure.",
          "An insurance broker experienced in business aviation.",
          "A management company if the aircraft will be managed or chartered.",
        ],
      },
      {
        type: "p",
        text: "Plan for the first year of ownership as well. Budget for crew training, any deferred items from the inspection, interior or connectivity updates, and the time needed to move the aircraft onto a new maintenance tracking program. Buying well is about discipline. A clear mission, a qualified inspection, complete records and a clean title together protect both the investment and the people who will fly in the aircraft.",
      },
    ],
    faq: [
      {
        q: "What is a pre buy inspection on a jet?",
        a: "It is an inspection chosen and paid for by the buyer, usually at an experienced service center, to assess the aircraft's condition, maintenance status and records before closing.",
      },
      {
        q: "Why do engine maintenance programs affect jet value?",
        a: "Enrolled engines have scheduled overhauls and many repairs covered by hourly payments already made, which lowers future cost for the next owner and supports resale value.",
      },
      {
        q: "Why use an escrow agent when buying an aircraft?",
        a: "An escrow agent holds the deposit and purchase funds, coordinates lien releases and files the bill of sale and registration, so neither party is exposed during closing.",
      },
    ],
  },
  {
    slug: "flying-private-out-of-dallas",
    title: "Flying Private Out of Dallas: Airports and Tips",
    description:
      "A guide to private jet airports in Dallas Fort Worth: Dallas Love Field, Addison, Fort Worth Meacham, Fort Worth Alliance and DFW, and how to choose one.",
    category: "Destinations",
    readMinutes: 4,
    publishedAt: "2026-12-01",
    keywords: [
      "private jet Dallas",
      "Dallas Love Field private terminal",
      "Addison Airport charter",
      "Fort Worth Meacham",
      "Fort Worth Alliance",
      "private jet DFW",
    ],
    body: [
      {
        type: "p",
        text: "Dallas Fort Worth is one of the most active business aviation markets in the United States. The metro area offers several airports suited to private flights, each with different strengths. Choosing the right one can save time on the ground and simplify the trip.",
      },
      { type: "h2", text: "Dallas Love Field (KDAL)" },
      {
        type: "p",
        text: "Dallas Love Field sits a few miles from downtown Dallas, close to Uptown, Highland Park and the Medical District. Alongside its airline service, it hosts a large concentration of private terminals operated by fixed base operators. Its location makes it a natural choice for travelers based in central Dallas and for business visitors heading downtown.",
      },
      { type: "h2", text: "Addison Airport (KADS)" },
      {
        type: "p",
        text: "Addison is a dedicated general aviation airport in north Dallas, near the Galleria, the Dallas North Tollway corridor and many corporate offices. It has no scheduled airline service and is one of the busiest general aviation airports in Texas. For travelers living or working in north Dallas, Plano or Frisco, Addison is often the most convenient option.",
      },
      { type: "h2", text: "Fort Worth Meacham International (KFTW)" },
      {
        type: "p",
        text: "Meacham is located just north of downtown Fort Worth, close to the Stockyards and the city's cultural district. It is a convenient airport for Fort Worth business travel and for events in the western half of the metroplex, with several private terminals serving business aircraft.",
      },
      { type: "h2", text: "Fort Worth Alliance (KAFW)" },
      {
        type: "p",
        text: "Alliance is an industrial airport north of Fort Worth, at the center of a large logistics and business park. It has long runways that accommodate large aircraft and is well known for cargo operations. It also serves business aviation and is useful for larger jets, heavier loads and travelers based in the northern suburbs of Fort Worth.",
      },
      { type: "h2", text: "Dallas Fort Worth International (KDFW)" },
      {
        type: "p",
        text: "DFW is one of the world's largest airline hubs. Private aircraft can use it, but heavy airline traffic and the scale of the airfield mean most business aviation travelers prefer one of the dedicated or smaller airports. DFW can make sense when connecting directly with an international airline flight or for very large aircraft.",
      },
      { type: "h2", text: "How to choose" },
      {
        type: "ul",
        items: [
          "Start with where your passengers live or are meeting, since drive time often matters more than flight time.",
          "Check aircraft size and runway needs for larger jets and heavier loads.",
          "Consider where available aircraft are based, since a nearby aircraft reduces positioning cost.",
          "Confirm customs availability when returning from an international trip.",
          "Ask about the specific private terminal and its parking and security arrangements.",
        ],
      },
      { type: "h2", text: "Other options in the area" },
      {
        type: "p",
        text: "The metroplex also has other general aviation fields, including Dallas Executive south of downtown and several suburban airports. They can be useful for smaller aircraft or for travelers based nearby. Runway length, services and hours vary, so confirm details before planning a flight from them.",
      },
      {
        type: "quote",
        text: "In Dallas, the best private airport is usually the one closest to your door that suits the aircraft you are flying.",
      },
      { type: "h2", text: "On the ground at a private terminal" },
      {
        type: "p",
        text: "At each of these airports, private flights use a fixed base operator rather than the airline terminal. Passengers typically arrive shortly before departure, park close to the building and board directly from the ramp. Many terminals can arrange for a car to meet the aircraft on arrival, and some offer hangar space, conference rooms and catering. Policies differ by facility, so confirm arrival time, parking and any vehicle access to the ramp ahead of the trip.",
      },
      { type: "h2", text: "Weather and timing" },
      {
        type: "p",
        text: "North Texas weather is often favorable for flying, but spring thunderstorms can cause delays and route changes, and occasional winter ice storms can bring de icing requirements and airport slowdowns. Summer heat can reduce aircraft performance on heavy departures. Building a little flexibility into the schedule during these seasons is wise.",
      },
      {
        type: "p",
        text: "EXJET is based in Dallas Fort Worth and lets travelers compare aircraft from FAA certificated Part 135 operators at airports across the region. The operator that holds operational control is identified on every quote, so you can choose the airport, the aircraft and the operator with full visibility.",
      },
    ],
    faq: [
      {
        q: "Which Dallas airport is best for private jets?",
        a: "It depends on where you are going. Dallas Love Field suits central Dallas, Addison suits north Dallas and the northern suburbs, and Meacham and Alliance suit Fort Worth.",
      },
      {
        q: "Can private jets fly into DFW International?",
        a: "Yes, but heavy airline traffic means most private flyers prefer Love Field, Addison, Meacham or Alliance. DFW can make sense for very large aircraft or airline connections.",
      },
      {
        q: "Does Addison Airport have airline service?",
        a: "No. Addison is a dedicated general aviation airport with no scheduled airline service, which makes it popular for business aviation in north Dallas.",
      },
    ],
  },
  {
    slug: "empty-leg-flights-explained",
    title: "Confirmed One Ways: How They Work and When to Book",
    description:
      "Confirmed one way private jet flights: why they exist, how they are priced, what can change, and what to check before you book.",
    summary:
      "A confirmed one way is a point to point flight an aircraft is already scheduled to make, usually to position for its next trip. It is offered on a set route and date, below a standard one way charter. The route and time follow the original trip, so they can move.",
    category: "Guides",
    readMinutes: 4,
    publishedAt: "2026-12-13",
    keywords: [
      "one way private jet",
      "confirmed one way flights",
      "point to point private jet",
      "one way charter",
      "private jet one way deals",
    ],
    body: [
      { type: "h2", text: "What a confirmed one way is" },
      {
        type: "p",
        text: "Aircraft move between trips. One that leaves a client in Aspen returns to its base in Dallas; one collected from maintenance flies to its first trip. Those flights are scheduled whether or not anyone is aboard.",
      },
      {
        type: "p",
        text: "Because the operator flies the route either way, it can offer the aircraft for less than a standard one way charter on the same route.",
      },
      { type: "h2", text: "What you give up" },
      {
        type: "ul",
        items: [
          "Route and date: set by the original trip, not by you.",
          "Timing: departure can move if the original client changes plans.",
          "Certainty: the flight can be withdrawn if the original trip is cancelled.",
          "The return: arranged separately.",
        ],
      },
      {
        type: "quote",
        text: "A confirmed one way suits a flexible schedule. A fixed meeting time calls for charter.",
      },
      { type: "h2", text: "Who it suits" },
      {
        type: "p",
        text: "Travelers with flexible dates, one way needs, or a second home on a common route. Companies moving a team on short notice when a flight happens to match.",
      },
      { type: "h2", text: "What to check before you book" },
      {
        type: "ul",
        items: [
          "The operator's name and Part 135 certificate.",
          "The aircraft type, year and seat count.",
          "What the price includes: the 7.5 percent federal excise tax, segment fees, catering and de icing.",
          "What happens if the flight moves or is withdrawn, and whether payment is refunded.",
          "When the operator confirms the flight.",
        ],
      },
      { type: "h2", text: "How EXJET handles one ways" },
      {
        type: "p",
        text: "Register the routes you fly. EXJET passes matching flights as operators release them. The operator is named on every flight and confirms it before you pay.",
      },
    ],
    faq: [
      {
        q: "Are confirmed one ways safe?",
        a: "They are flown by the same operator, aircraft and crew under the same rules as any charter flight. Check that the operator holds a Part 135 certificate and is named on the quote.",
      },
      {
        q: "Can I change the date or route?",
        a: "Usually not. The route and date follow the original trip. A change makes it a new charter, priced as one.",
      },
      {
        q: "Can a confirmed one way be withdrawn?",
        a: "Yes. If the original trip moves or is cancelled, the flight may change or not happen. Read the refund terms before you pay.",
      },
      {
        q: "Are taxes included in one way prices?",
        a: "Not always. Ask whether the price includes the 7.5 percent federal excise tax and segment fees, and see them listed on the quote.",
      },
    ],
  },
  {
    slug: "what-is-a-dry-lease",
    title: "What Is a Dry Lease? Business Jet Dry Leasing Explained",
    description:
      "A business jet dry lease provides the aircraft without crew. Learn who holds operational control, the FAA truth in leasing rules and what to settle first.",
    summary:
      "A dry lease provides an aircraft without crew. The lessee holds operational control and is responsible for crew, maintenance oversight and compliance, typically flying under Part 91 for its own travel. It is not a way to sell flights to others.",
    category: "Ownership",
    readMinutes: 4,
    publishedAt: "2026-12-13",
    keywords: [
      "dry lease",
      "aircraft dry lease",
      "business jet dry lease",
      "dry lease vs wet lease",
      "truth in leasing",
    ],
    body: [
      { type: "h2", text: "Dry lease and wet lease" },
      {
        type: "ul",
        items: [
          "Dry lease: the aircraft only. The lessee supplies crew and holds operational control.",
          "Wet lease: aircraft and crew together. The lessor keeps operational control.",
        ],
      },
      { type: "h2", text: "Who uses a dry lease" },
      {
        type: "p",
        text: "Companies with their own flight department that need an additional aircraft or a different type for a period. Owners who hold an aircraft in one entity and fly it from another. Operators covering an aircraft out for maintenance.",
      },
      { type: "h2", text: "Operational control" },
      {
        type: "p",
        text: "Operational control means authority over starting, conducting and ending each flight. In a dry lease it sits with the lessee. The lessee hires and qualifies the crew, decides whether a flight goes, and carries the regulatory responsibility for it.",
      },
      {
        type: "quote",
        text: "Whoever holds operational control carries the responsibility. Settle it in writing before the first flight.",
      },
      { type: "h2", text: "FAA truth in leasing" },
      {
        type: "p",
        text: "For a US registered large civil aircraft, over 12,500 pounds maximum takeoff weight, 14 CFR 91.23 applies. The lease must carry a truth in leasing statement naming who holds operational control. A copy goes to the FAA within 24 hours of signing, a copy stays aboard, and the local Flight Standards District Office is notified at least 48 hours before the first flight.",
      },
      { type: "h2", text: "Where dry leases go wrong" },
      {
        type: "p",
        text: "A dry lease paired with a crew supplied by the lessor can amount to illegal charter: transportation sold without a Part 135 certificate. Insurance may not respond to a flight flown outside the lease's terms. Aviation counsel should review the lease and the crew arrangement.",
      },
      { type: "h2", text: "What to settle first" },
      {
        type: "ul",
        items: [
          "Aircraft type, base and term.",
          "Crew: who supplies them and their qualification on type.",
          "Maintenance program and who oversees it.",
          "Insurance: hull and liability limits, named insureds.",
          "Rate basis: monthly, hourly or both.",
        ],
      },
      { type: "h2", text: "Dry lease through EXJET" },
      {
        type: "p",
        text: "EXJET quotes a dry lease by aircraft and term. Lessee crew, maintenance and insurance requirements are set out in the lease.",
      },
    ],
    faq: [
      {
        q: "Who holds operational control in a dry lease?",
        a: "The lessee. It supplies and qualifies the crew and is responsible for each flight.",
      },
      {
        q: "Can I sell flights on a dry leased aircraft?",
        a: "No. Selling transportation to others requires a Part 135 certificate. A dry lease is for the lessee's own use.",
      },
      {
        q: "What is the truth in leasing rule?",
        a: "14 CFR 91.23 requires leases of US registered large civil aircraft to state who holds operational control, to be sent to the FAA within 24 hours of signing, and the local FSDO to be notified at least 48 hours before the first flight.",
      },
      {
        q: "Is a dry lease the same as a wet lease?",
        a: "No. A wet lease includes crew and the lessor keeps operational control. A dry lease is the aircraft only.",
      },
    ],
  },
  {
    slug: "how-fractional-jet-ownership-works",
    title: "How Fractional Jet Ownership Works",
    description:
      "How fractional jet ownership works: share sizes and annual hours, the three costs, contract terms, what Part 91 Subpart K covers and what to compare.",
    summary:
      "Fractional ownership is the purchase of a share in a specific aircraft. The share sets your annual hours, commonly about 50 hours for a one sixteenth share. The program supplies crews, maintenance and availability in return for a monthly fee and an hourly rate.",
    category: "Ownership",
    readMinutes: 5,
    publishedAt: "2026-12-13",
    keywords: [
      "fractional jet ownership",
      "fractional ownership",
      "fractional private jet",
      "fractional jet cost",
      "Part 91 Subpart K",
    ],
    body: [
      { type: "h2", text: "Share size and hours" },
      {
        type: "p",
        text: "Shares are sold as fractions of one aircraft. A one sixteenth share commonly corresponds to about 50 flight hours a year, a one eighth to about 100, a one quarter to about 200. You fly your hours on that aircraft or an equivalent one in the program's fleet.",
      },
      { type: "h2", text: "The three costs" },
      {
        type: "ul",
        items: [
          "Acquisition: the price of the share, paid at the start.",
          "Monthly management fee: crews, hangar, training, insurance and fixed maintenance.",
          "Occupied hourly rate: charged for each hour flown, often with a fuel component.",
        ],
      },
      {
        type: "p",
        text: "Federal excise tax and segment fees can also apply. Model all three costs over the full term, not the first year.",
      },
      { type: "h2", text: "Term and exit" },
      {
        type: "p",
        text: "Contracts commonly run about five years. At the end, the program buys the share back at a value tied to the aircraft's market price, so depreciation is part of the cost. Some programs offer leased shares, which lower the upfront amount and raise the monthly fee.",
      },
      {
        type: "quote",
        text: "The share buys availability. Depreciation and the monthly fee are the price of it.",
      },
      { type: "h2", text: "How it is regulated" },
      {
        type: "p",
        text: "In the United States, fractional programs operate under 14 CFR Part 91 Subpart K. It sets program management, crew rest, training and maintenance standards above those of ordinary Part 91 flying.",
      },
      { type: "h2", text: "Who it suits" },
      {
        type: "p",
        text: "Flyers with roughly 50 to 200 hours a year, steady patterns and a preference for one aircraft type. Under about 50 hours, charter or a membership usually costs less. Above about 200, whole ownership or a long term lease deserves a model.",
      },
      { type: "h2", text: "What to compare" },
      {
        type: "ul",
        items: [
          "Guaranteed availability and the notice it requires.",
          "Peak day rules and blackout periods.",
          "Minimum daily flight time and repositioning charges.",
          "Interchange: flying a larger or smaller aircraft, and the rate for it.",
          "Buyback terms and early exit costs.",
        ],
      },
      { type: "h2", text: "Fractional through EXJET" },
      {
        type: "p",
        text: "The EXJET sales desk sizes a share to your annual hours and aircraft class, light jet to ultra long range.",
      },
    ],
    faq: [
      {
        q: "How many hours does a fractional share include?",
        a: "Commonly about 50 hours a year for a one sixteenth share, scaling with share size. Each program sets its own figures.",
      },
      {
        q: "What are the ongoing costs of fractional ownership?",
        a: "A monthly management fee and an occupied hourly rate for each hour flown, plus applicable taxes and fees.",
      },
      {
        q: "What happens at the end of a fractional contract?",
        a: "The program usually buys back the share at a value tied to the aircraft's market price at that time.",
      },
      {
        q: "Which FAA rules govern fractional programs?",
        a: "14 CFR Part 91 Subpart K, which sets standards for program management, crews, training and maintenance.",
      },
    ],
  },
  {
    slug: "jet-card-vs-membership-vs-on-demand-charter",
    title: "Jet Card vs Membership vs On Demand Charter",
    description:
      "Jet card, private jet membership or on demand charter: how each one is paid for, what it commits you to, and which suits your annual flight hours.",
    summary:
      "On demand charter is paid trip by trip with no commitment. A jet card prepays a block of hours for fixed or capped rates. A membership charges an annual fee for access and member pricing, without prepaying hours.",
    category: "Guides",
    readMinutes: 4,
    publishedAt: "2026-12-13",
    keywords: [
      "jet card vs membership",
      "private jet membership",
      "jet card",
      "on demand charter",
      "private jet card comparison",
    ],
    body: [
      { type: "h2", text: "The three models" },
      {
        type: "ul",
        items: [
          "On demand charter: a quote for each trip. No fee, no deposit, no commitment.",
          "Jet card: hours or a deposit paid up front, in return for fixed or capped hourly rates.",
          "Membership: an annual fee for access and member pricing. Hours are not prepaid.",
        ],
      },
      { type: "h2", text: "On demand charter" },
      {
        type: "p",
        text: "You choose the aircraft for each mission and pay for that trip only. Prices move with demand and positioning, and peak days can be tight. It suits flyers with few or irregular trips.",
      },
      { type: "h2", text: "Jet card" },
      {
        type: "p",
        text: "A jet card fixes the hourly rate for an aircraft category and promises availability with set notice. The price of certainty is capital paid in advance and terms that vary widely between programs.",
      },
      { type: "h2", text: "Membership" },
      {
        type: "p",
        text: "A membership keeps capital in your hands. You pay an annual fee and fly at member pricing on each trip. It suits flyers who want better terms than open charter without buying hours.",
      },
      {
        type: "quote",
        text: "Compare the terms, not the headline rate. Peak days and minimums decide the real cost.",
      },
      { type: "h2", text: "What to compare" },
      {
        type: "ul",
        items: [
          "Peak day surcharges and blackout dates.",
          "Minimum daily flight time per leg or per day.",
          "Callout notice for guaranteed availability.",
          "Whether a deposit is refundable, and when it expires.",
          "Rate escalation and fuel surcharges over the term.",
          "Interchange between aircraft categories.",
        ],
      },
      { type: "h2", text: "By annual hours" },
      {
        type: "ul",
        items: [
          "Under about 50 hours: on demand charter, a membership or a jet card.",
          "About 50 to 200 hours: jet cards, memberships and fractional ownership deserve a model.",
          "Above about 200 hours: whole ownership or a long term lease.",
        ],
      },
      { type: "h2", text: "EXJET Membership" },
      {
        type: "p",
        text: "EXJET Membership is $55,000 for 1 year, $45,000 a year for 3 years ($135,000 at signing), or $35,000 a year for 5 years ($175,000 at signing): wholesale operator rates and every confirmed one way, from ARGUS rated operators. No prepaid hours.",
      },
    ],
    faq: [
      {
        q: "What is the difference between a jet card and a membership?",
        a: "A jet card prepays hours or a deposit for fixed or capped rates. A membership charges an annual fee for access and member pricing without prepaying hours.",
      },
      {
        q: "Is a jet card worth it?",
        a: "It can be for steady flyers who value fixed rates and guaranteed availability. Compare peak day rules, minimums and deposit terms against charter on your actual routes.",
      },
      {
        q: "How much does an EXJET membership cost?",
        a: "EXJET Membership is $55,000 for 1 year, $45,000 a year for 3 years ($135,000 at signing), or $35,000 a year for 5 years ($175,000 at signing). Members get wholesale operator rates and every confirmed one way, from ARGUS rated operators.",
      },
    ],
  },
];

articles.push(...moreArticles);
// Articles written to the EXJET articles folder, imported by scripts/import-articles.py. Slugs already used above are skipped there.
articles.push(...importedArticles.filter((a) => !articles.some((x) => x.slug === a.slug)));

/** Hidden, not deleted (Dec 21 2026): outside the services shown. Aircraft buying shown again Dec 23 2026. */
export const HIDDEN_ARTICLE_SLUGS = [
  "how-fractional-jet-ownership-works",
  "what-is-a-dry-lease",
  "what-is-acmi-wet-lease",
  "charter-vs-fractional-vs-dry-lease-vs-ownership",
];
for (let i = articles.length - 1; i >= 0; i--) if (HIDDEN_ARTICLE_SLUGS.includes(articles[i].slug)) articles.splice(i, 1);
// Links to an article that is not shown keep their words and lose the link.
const unlink = (t: string) => t.replace(/\[([^\]]+)\]\(\/insights\/([a-z0-9-]+)\)/g, (m, label: string, slug: string) => (articles.some((a) => a.slug === slug) ? m : label));
// Dec 21: "Yes, 1 year" ($65,000 term) and "The numbers I gave you is what I experienced on the charter market for the past year".
const TERMS: [string, string][] = [
  ["a $65,000 membership or a $35,000 plan", "a $65,000 membership for 1 year or a $35,000 plan"],
  ["a $65,000 membership, the figure used", "a $65,000 membership for 1 year, the figure used"],
  ["a $65,000 membership with wholesale", "a $65,000 a year membership with wholesale"],
  ["a $65,000 fee with wholesale", "a $65,000 a year fee with wholesale"],
  ["either $65,000 for the membership or", "either $65,000 for a 1 year membership or"],
  ["In EXJET's illustrative Challenger 300 comparison,", "In EXJET's Challenger 300 comparison, using EXJET's super midsize wholesale rate range as of December 2026,"],
  ["In EXJET's illustrative Challenger 300 example,", "In EXJET's Challenger 300 example, using EXJET's super midsize wholesale rate range as of December 2026,"],
  ["EXJET's illustrative comparison uses a Challenger 300, a super midsize jet.", "EXJET's comparison uses a Challenger 300, a super midsize jet, at EXJET's super midsize wholesale rate range as of December 2026."],
  // Dec 29 2026: member rates are EXJET's own wholesale ranges by cabin, not market observations.
  ["On the Challenger 300 rates EXJET saw on the charter market over the past year,", "On a Challenger 300 at EXJET's super midsize wholesale rate range as of December 2026,"],
  ["Using the Challenger 300 rates EXJET saw on the charter market over the past year,", "Using a Challenger 300 at EXJET's super midsize wholesale rate range as of December 2026,"],
  ["and the rates we saw on the charter market over the past year:", "at EXJET's super midsize wholesale rate range as of December 2026:"],
  ["All figures are illustrative.", "Rates are EXJET's wholesale rate ranges as of December 2026, not a quote."],
  // Dec 30 2026, EXJET: "Member ship 55k 45k 35k": 1 year $55,000; 3 years $45,000 a year ($135,000 at signing);
  // 5 years $35,000 a year ($175,000 at signing). The article files still carry the Dec 29 prices.
  ["$45,000 a year paid as $225,000 at signing", "$35,000 a year paid as $175,000 at signing"],
  ["$55,000 a year paid as $165,000 at signing", "$45,000 a year paid as $135,000 at signing"],
  ["$65,000 1 year membership", "$55,000 1 year membership"],
  ["$65,000 membership for 1 year", "$55,000 membership for 1 year"],
  ["$65,000 a year membership", "$55,000 a year membership"],
  ["$65,000 1 year fee", "$55,000 1 year fee"],
  ["$65,000 a year fee", "$55,000 a year fee"],
  ["$65,000 fee for 1 year", "$55,000 fee for 1 year"],
  ["either $65,000 for a 1 year membership", "either $55,000 for a 1 year membership"],
  ["At a $6,500 wholesale rate: $65,000 ÷ ($13,000 minus $6,500) = $65,000 ÷ $6,500 = 10.0 hours.", "At a $6,500 wholesale rate: $55,000 ÷ ($13,000 minus $6,500) = $55,000 ÷ $6,500 = 8.5 hours."],
  ["At a $9,200 wholesale rate: $65,000 ÷ ($13,000 minus $9,200) = $65,000 ÷ $3,800 = 17.1 hours.", "At a $9,200 wholesale rate: $55,000 ÷ ($13,000 minus $9,200) = $55,000 ÷ $3,800 = 14.5 hours."],
  ["For a $65,000 fee, a $13,000 card rate and a $9,200 member rate, that is 65,000 divided by 3,800, or about 17.1 hours.", "For a $55,000 fee, a $13,000 card rate and a $9,200 member rate, that is 55,000 divided by 3,800, or about 14.5 hours."],
  ["the same math gives about 8.5 hours a year at $6,500 and 14.5 hours a year at $9,200, or 25.4 to 43.4 hours across the 3 years", "the same math gives about 6.9 hours a year at $6,500 and 11.8 hours a year at $9,200, or 20.8 to 35.5 hours across the 3 years"],
  ["it gives about 6.9 hours a year at $6,500 and 11.8 hours a year at $9,200, or 34.6 to 59.2 hours across the 5 years, and the plan costs $100,000 less than five 1 year memberships at $65,000", "it gives about 5.4 hours a year at $6,500 and 9.2 hours a year at $9,200, or 26.9 to 46.1 hours across the 5 years, and the plan costs $100,000 less than five 1 year memberships at $55,000"],
  ["between about 10 and 17 hours", "between about 8.5 and 14.5 hours"],
  ["10 to 17", "8.5 to 14.5"],
  ["$30,000 to $585,000", "$40,000 to $595,000"],
  ["savings at 100 hours are $246,000 to $536,250 rather than $315,000 to $585,000", "savings at 100 hours are $256,000 to $546,250 rather than $325,000 to $595,000"],
  // Dec 30 2026, EXJET: "repo is charged at a discount or at cost", then "25-75%". The comparison still bills every hour at the full rate.
  ["and the comparison bills non occupied hours at the same hourly rate on both sides.", "and the comparison bills non occupied hours at the full hourly rate on both sides. EXJET charges repositioning at 25% to 75% off the occupied hourly rate, or at cost, so a member's total can be lower."],
  ["with non occupied hours billed at the same rate on both sides.", "with non occupied hours billed at the full rate on both sides. EXJET charges repositioning at 25% to 75% off the occupied hourly rate, or at cost, so a member's total can be lower."],
  ["with non occupied hours at the same rate, and leave out", "with non occupied hours at the full rate (EXJET charges repositioning at 25% to 75% off the occupied hourly rate, or at cost), and leave out"],
];
// Dec 30 2026: the article tables built on the $65,000 fee, recalculated for $55,000. Whole rows only.
const ROWS: [string, string][] = [
  ["25|$227,500|$295,000|$325,000|$30,000 to $97,500", "25|$217,500|$285,000|$325,000|$40,000 to $107,500"],
  ["50|$390,000|$525,000|$650,000|$125,000 to $260,000", "50|$380,000|$515,000|$650,000|$135,000 to $270,000"],
  ["75|$552,500|$755,000|$975,000|$220,000 to $422,500", "75|$542,500|$745,000|$975,000|$230,000 to $432,500"],
  ["100|$715,000|$985,000|$1,300,000|$315,000 to $585,000", "100|$705,000|$975,000|$1,300,000|$325,000 to $595,000"],
  ["$6,500|$6,987.50|10.8 hours", "$6,500|$6,987.50|9.1 hours"],
  ["$9,200|$9,890|20.9 hours", "$9,200|$9,890|17.7 hours"],
];
const row = (r: string[]) => { const m = ROWS.find(([a]) => a === r.join("|")); return m ? m[1].split("|") : r; };
const terms = (t: string) => TERMS.reduce((x, [a, b]) => x.split(a).join(b), t);
for (const a of articles) {
  a.description = terms(a.description);
  a.summary = a.summary && terms(a.summary);
  a.faq = a.faq.map((f) => ({ q: f.q, a: terms(f.a) }));
  a.body = a.body.map((b) =>
    b.type === "ul" ? { ...b, items: b.items.map(terms) } : b.type === "table" ? { ...b, rows: b.rows.map((r) => row(r).map(terms)) } : { ...b, text: terms(b.text) },
  );
}
for (const a of articles) {
  a.summary = a.summary && unlink(a.summary);
  a.faq = a.faq.map((f) => ({ q: f.q, a: unlink(f.a) }));
  a.body = a.body.map((b) =>
    b.type === "ul" ? { ...b, items: b.items.map(unlink) } : b.type === "table" ? { ...b, rows: b.rows.map((r) => r.map(unlink)) } : { ...b, text: unlink(b.text) },
  );
}

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}
