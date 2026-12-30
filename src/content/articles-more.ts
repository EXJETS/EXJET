import type { Article } from "./articles";

/** Guides added Dec 21 2026 for long tail search. Facts kept general; the attorney reviews tax lines. */
export const moreArticles: Article[] = [
  {
    slug: "federal-excise-tax-private-jet-charter",
    title: "Federal Excise Tax on Private Jet Charter Explained",
    description:
      "What the 7.5 percent federal excise tax and the per passenger segment fee add to a private jet charter, when they apply, and how they appear on a quote.",
    category: "Guides",
    readMinutes: 4,
    publishedAt: "2026-12-21",
    summary:
      "Domestic charter flights carry a 7.5 percent federal excise tax on the charter price, plus a per passenger domestic segment fee that the IRS adjusts each year. International flights carry different fees. Both belong on the quote as their own lines.",
    keywords: [
      "federal excise tax private jet",
      "FET private jet charter",
      "7.5 percent excise tax charter",
      "segment fee private jet",
      "private jet charter taxes",
    ],
    body: [
      { type: "h2", text: "The 7.5 percent tax" },
      {
        type: "p",
        text: "Commercial air transportation of persons within the United States is taxed at 7.5 percent of the amount paid. On a charter, that is the charter price, including positioning and most fees billed by the operator.",
      },
      { type: "h2", text: "The segment fee" },
      {
        type: "p",
        text: "A flat domestic segment fee applies to each passenger on each takeoff and landing. The IRS adjusts it for inflation every year, so the amount on your quote should match the current year's figure.",
      },
      { type: "h2", text: "International flights" },
      {
        type: "p",
        text: "Flights to or from a foreign airport usually pay an international arrival or departure fee per passenger instead of the 7.5 percent tax on the whole trip. Rules for Alaska, Hawaii and flights near the border differ. The operator applies them.",
      },
      { type: "h2", text: "What to check on a quote" },
      {
        type: "ul",
        items: [
          "The excise tax shown as its own line, at 7.5 percent.",
          "Segment fees shown per passenger, per leg.",
          "Whether fees billed later, such as de icing, are taxed when billed.",
          "International legs priced with the right fees.",
        ],
      },
      {
        type: "quote",
        text: "A quote that hides taxes inside one number is harder to compare. Ask for each line.",
      },
    ],
    faq: [
      {
        q: "Is the excise tax included in the hourly rate?",
        a: "Usually not. Hourly rates are quoted before tax. The 7.5 percent tax is added to the charter price.",
      },
      {
        q: "Do confirmed one ways pay the excise tax?",
        a: "Yes, when they are domestic flights sold to passengers. The tax applies to the price paid.",
      },
      {
        q: "Who pays the tax to the government?",
        a: "The party that collects the payment, usually the operator, remits it. It still appears on your quote.",
      },
    ],
  },
  {
    slug: "what-is-included-in-a-private-jet-charter-quote",
    title: "What Is Included in a Private Jet Charter Quote",
    description:
      "A line by line look at a private jet charter quote: flight time, positioning, landing and handling fees, crew overnights, catering, de icing and taxes.",
    category: "Guides",
    readMinutes: 4,
    publishedAt: "2026-12-21",
    summary:
      "A charter quote covers the aircraft, crew and fuel for the flight time, plus positioning, airport fees and taxes. Catering, de icing, Wi Fi and overnight costs are often extra. Read each line before you sign.",
    keywords: [
      "private jet charter quote",
      "what does a private jet charter include",
      "private jet charter fees",
      "positioning fee private jet",
      "de icing fee private jet",
    ],
    body: [
      { type: "h2", text: "Lines most quotes include" },
      {
        type: "ul",
        items: [
          "Flight time: the aircraft, crew and fuel, billed by the hour.",
          "Positioning: flying the aircraft to you and back to base.",
          "Landing, handling and parking at each airport.",
          "Crew overnights when the trip spans nights away.",
          "Federal excise tax and segment fees.",
        ],
      },
      { type: "h2", text: "Lines that are often extra" },
      {
        type: "ul",
        items: [
          "Catering beyond light snacks.",
          "De icing, billed after the flight at cost.",
          "Wi Fi use on some aircraft.",
          "Hangar fees in winter.",
          "Daily minimums when the aircraft waits for you.",
        ],
      },
      { type: "h2", text: "Why two quotes differ" },
      {
        type: "p",
        text: "Two operators can quote the same route far apart. Base location drives positioning. Aircraft age, cabin, crew experience and how the operator prices waiting days all move the total.",
      },
      {
        type: "quote",
        text: "Compare totals, not hourly rates.",
      },
    ],
    faq: [
      {
        q: "Is the quote final?",
        a: "The flight price is fixed once you sign. Costs billed later, such as de icing or catering changes, are added after the trip.",
      },
      {
        q: "Why am I paying for flight time with no one aboard?",
        a: "That is positioning. The aircraft must fly to your departure airport and back to base. Confirmed one ways avoid it by using flights already scheduled.",
      },
      {
        q: "What is a daily minimum?",
        a: "Many operators bill a minimum number of hours for each day the aircraft is with you, whether it flies or waits.",
      },
    ],
  },
  {
    slug: "part-135-operator-vs-charter-broker",
    title: "Part 135 Operators and Charter Brokers: Who Flies You",
    description:
      "The difference between a Part 135 charter operator and a charter broker, who holds operational control, and what a client should see in writing before paying.",
    category: "Industry",
    readMinutes: 4,
    publishedAt: "2026-12-21",
    summary:
      "A Part 135 operator holds the FAA certificate, the aircraft and the crew, and has operational control of the flight. A broker arranges the flight for you with an operator. The operator should be named on every quote.",
    keywords: [
      "Part 135 operator",
      "charter broker vs operator",
      "who operates my private jet",
      "operational control charter",
      "Part 295 charter broker",
    ],
    body: [
      { type: "h2", text: "The operator" },
      {
        type: "p",
        text: "A Part 135 certificate lets a company carry passengers for hire. The operator maintains the aircraft, trains the crew and decides whether a flight is safe to operate. That responsibility is called operational control.",
      },
      { type: "h2", text: "The broker" },
      {
        type: "p",
        text: "A broker finds an operator and aircraft for your trip and handles the booking. Under the Department of Transportation's rules for charter brokers, the broker must disclose that it is not the operator and name the operator.",
      },
      { type: "h2", text: "What to see in writing" },
      {
        type: "ul",
        items: [
          "The operator's legal name and certificate.",
          "The aircraft type and registration.",
          "Who you pay and who refunds you.",
          "The cancellation terms.",
        ],
      },
      { type: "h2", text: "How EXJET works" },
      {
        type: "p",
        text: "EXJET arranges flights with certificated operators. The operator is named on every quote and holds operational control of every flight.",
      },
    ],
    faq: [
      {
        q: "Is it safe to book through a broker?",
        a: "It can be, when the operator is named and certificated. Check the operator, not only the broker.",
      },
      {
        q: "Can I check an operator's certificate?",
        a: "Yes. Ask for the certificate number and the FAA district office that oversees it.",
      },
    ],
  },
  {
    slug: "private-jet-baggage-allowance",
    title: "Private Jet Baggage: How Much Fits by Cabin",
    description:
      "How much luggage fits on a light, midsize, super midsize and heavy private jet, plus skis, golf bags and pets, and why bags shape the aircraft you book.",
    category: "Guides",
    readMinutes: 3,
    publishedAt: "2026-12-21",
    summary:
      "Baggage space grows with the cabin. A light jet takes a few bags; a heavy jet takes a full family's luggage with skis. Tell the operator every bag, ski bag and golf bag before you book.",
    keywords: [
      "private jet baggage allowance",
      "how much luggage on a private jet",
      "skis on a private jet",
      "golf clubs private jet",
      "private jet luggage capacity",
    ],
    body: [
      { type: "h2", text: "By cabin" },
      {
        type: "ul",
        items: [
          "Light: a few carry ons and soft bags. Skis and golf bags are tight.",
          "Midsize: one suitcase each plus carry ons.",
          "Super midsize: room for skis or golf bags with luggage.",
          "Heavy and long range: large suitcases, ski and golf bags, and bags reachable in flight.",
        ],
      },
      { type: "h2", text: "Why it matters" },
      {
        type: "p",
        text: "Weight and volume both count. Full bags on a full cabin can limit fuel and force a stop. Count every bag when you request a quote so the right aircraft is offered.",
      },
      { type: "h2", text: "Soft bags" },
      {
        type: "p",
        text: "Baggage holds have narrow doors and curved walls. Soft bags fit where hard cases do not.",
      },
    ],
    faq: [
      {
        q: "Can I bring my dog?",
        a: "Most operators accept pets in the cabin with notice. Ask before you book and bring health papers for international trips.",
      },
      {
        q: "Is there a weight limit?",
        a: "Each aircraft has one. The operator checks total weight against fuel and runway for every flight.",
      },
    ],
  },
  {
    slug: "flying-private-internationally",
    title: "Flying Private Internationally: Passports, Customs and Timing",
    description:
      "What to prepare for an international private jet flight: passports, visas, customs, the passenger manifest, airports of entry and pets, from the United States.",
    category: "Guides",
    readMinutes: 4,
    publishedAt: "2026-12-21",
    summary:
      "International charter needs a valid passport for everyone aboard, any visas required, and passenger details sent to the operator ahead of time for customs. Returning flights land first at an airport with customs.",
    keywords: [
      "international private jet charter",
      "private jet customs",
      "flying private to Mexico",
      "private jet to London",
      "passport private jet",
    ],
    body: [
      { type: "h2", text: "Before you fly" },
      {
        type: "ul",
        items: [
          "A passport valid for the full trip, often six months beyond it.",
          "Visas or entry forms where the destination requires them.",
          "Full names, birth dates and passport details sent to the operator.",
          "Pet papers when an animal travels.",
        ],
      },
      { type: "h2", text: "Customs" },
      {
        type: "p",
        text: "The operator sends the passenger list to customs before departure. Officers often clear private flights at the aircraft or in a private terminal. Returning to the United States, the first landing must be at an airport with customs.",
      },
      { type: "h2", text: "Range and stops" },
      {
        type: "p",
        text: "Transatlantic flights need a heavy or long range jet to cross nonstop. Smaller jets can make the trip with stops. Mexico and the Caribbean suit most midsize and larger jets.",
      },
    ],
    faq: [
      {
        q: "Do I clear customs on a private jet?",
        a: "Yes. Every passenger clears customs. It is usually faster than at a commercial terminal.",
      },
      {
        q: "How early should I send passport details?",
        a: "As early as you can. Operators need them before departure to file with customs.",
      },
    ],
  },
  {
    slug: "booking-a-private-jet-for-the-holidays",
    title: "Booking a Private Jet for the Holidays and Peak Dates",
    description:
      "When to book a private jet for Thanksgiving, Christmas, New Year, spring break and major events, why prices rise, and how to keep your aircraft and date.",
    category: "Guides",
    readMinutes: 3,
    publishedAt: "2026-12-21",
    summary:
      "Peak dates sell out first. Book weeks ahead for holidays, ski season and major events, expect higher prices and daily minimums, and read the cancellation terms before you sign.",
    keywords: [
      "private jet holidays",
      "book private jet Christmas",
      "private jet peak days",
      "Aspen private jet Christmas",
      "private jet spring break",
    ],
    body: [
      { type: "h2", text: "The busiest dates" },
      {
        type: "ul",
        items: [
          "Thanksgiving week.",
          "December 18 to January 3.",
          "Presidents Day and spring break.",
          "Major sporting and art events.",
        ],
      },
      { type: "h2", text: "What changes on peak dates" },
      {
        type: "p",
        text: "Fewer aircraft are free, positioning costs rise, and some operators add peak day surcharges or longer daily minimums. Mountain airports limit parking and slots.",
      },
      { type: "h2", text: "How to keep your trip" },
      {
        type: "ul",
        items: [
          "Request early, with flexible times if you can.",
          "Consider a nearby airport with more space.",
          "Sign and pay promptly once you accept a quote.",
          "Read the cancellation terms for peak dates.",
        ],
      },
    ],
    faq: [
      {
        q: "How far ahead should I book for Christmas?",
        a: "Weeks ahead for popular routes, especially ski airports. Last minute aircraft exist but cost more.",
      },
      {
        q: "Are confirmed one ways available on holidays?",
        a: "Yes, as aircraft reposition before and after peak days. They are less predictable.",
      },
    ],
  },
];
