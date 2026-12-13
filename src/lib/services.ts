// The three EXJET service lines. Each has its own landing page, its own
// booking path and its own aircraft classes. Private jet classes live in
// catalog.ts (CATEGORIES) because listings and pricing use them.

export type ServiceKind = "jet" | "airliner" | "cargo";

export type ServiceClass = {
  slug: string;
  name: string;
  short: string;
  examples: string[];
  seats?: number;          // airliner: typical maximum seats
  payloadLb?: number;      // cargo: typical maximum payload
  rangeNm: number;
  cruiseKts: number;
  scale: number;           // drawing size on the class card
  bestFor: string;
};

export const AIRLINER_CLASSES: ServiceClass[] = [
  { slug: "regional", name: "Regional jet", short: "Regional", examples: ["Embraer E175", "CRJ900", "Embraer E190"], seats: 100, rangeNm: 2000, cruiseKts: 430, scale: 0.7, bestFor: "Teams, wedding parties and short hops into smaller airports" },
  { slug: "narrowbody", name: "Narrowbody airliner", short: "Narrowbody", examples: ["Airbus A320", "Boeing 737-800", "Airbus A321"], seats: 220, rangeNm: 3000, cruiseKts: 450, scale: 0.8, bestFor: "Sports teams, tours and corporate groups up to about 220" },
  { slug: "long-range-narrowbody", name: "Long range narrowbody", short: "Long range narrowbody", examples: ["Boeing 757-200", "Airbus A321LR", "Boeing 737 MAX 8"], seats: 220, rangeNm: 3900, cruiseKts: 460, scale: 0.85, bestFor: "Transatlantic groups and longer domestic trips" },
  { slug: "widebody", name: "Widebody airliner", short: "Widebody", examples: ["Boeing 767-300ER", "Airbus A330", "Boeing 787"], seats: 330, rangeNm: 6000, cruiseKts: 470, scale: 0.92, bestFor: "Large groups, events and long haul programs" },
  { slug: "large-widebody", name: "Large widebody", short: "Large widebody", examples: ["Boeing 777-300ER", "Airbus A350", "Boeing 747-8"], seats: 450, rangeNm: 7300, cruiseKts: 485, scale: 1, bestFor: "Pilgrimages, tours and evacuations at the largest scale" },
];

export const CARGO_CLASSES: ServiceClass[] = [
  { slug: "express", name: "Express freighter", short: "Express", examples: ["Cessna Caravan", "Pilatus PC-12", "Learjet 35 freighter"], payloadLb: 3000, rangeNm: 1000, cruiseKts: 260, scale: 0.6, bestFor: "Urgent parts, AOG spares and time critical documents" },
  { slug: "turboprop", name: "Turboprop freighter", short: "Turboprop", examples: ["ATR 72F", "Saab 340F", "Dash 8 freighter"], payloadLb: 16000, rangeNm: 900, cruiseKts: 270, scale: 0.72, bestFor: "Regional pallets and island or short runway deliveries" },
  { slug: "narrowbody-freighter", name: "Narrowbody freighter", short: "Narrowbody", examples: ["Boeing 737-800BCF", "Boeing 757-200F", "Airbus A321P2F"], payloadLb: 85000, rangeNm: 2500, cruiseKts: 450, scale: 0.82, bestFor: "Full pallet loads, e-commerce and automotive parts" },
  { slug: "widebody-freighter", name: "Widebody freighter", short: "Widebody", examples: ["Boeing 767-300F", "Airbus A330-200F"], payloadLb: 125000, rangeNm: 3200, cruiseKts: 465, scale: 0.92, bestFor: "Main deck pallets, perishables and project cargo" },
  { slug: "heavy-freighter", name: "Heavy freighter", short: "Heavy", examples: ["Boeing 777F", "Boeing 747-400F", "Boeing 747-8F"], payloadLb: 230000, rangeNm: 4400, cruiseKts: 480, scale: 1, bestFor: "Intercontinental volume, livestock and humanitarian lift" },
  { slug: "outsize", name: "Outsize freighter", short: "Outsize", examples: ["Antonov An-124", "Boeing 747 nose loader"], payloadLb: 260000, rangeNm: 2900, cruiseKts: 430, scale: 1, bestFor: "Oversize machinery, energy equipment and heavy vehicles" },
];

export function classesFor(kind: ServiceKind): ServiceClass[] {
  return kind === "airliner" ? AIRLINER_CLASSES : kind === "cargo" ? CARGO_CLASSES : [];
}

export function serviceClassName(kind: ServiceKind, slug: string | null | undefined) {
  if (!slug) return null;
  return classesFor(kind).find((c) => c.slug === slug)?.name ?? null;
}

export const ADDONS_BY_SERVICE: Record<ServiceKind, { id: string; label: string; note: string }[]> = {
  jet: [
    { id: "catering", label: "Catering", note: "Menu shared after booking" },
    { id: "car_departure", label: "Car to the departure FBO", note: "Chauffeur pickup" },
    { id: "car_arrival", label: "Car from the arrival FBO", note: "Chauffeur meets the aircraft" },
    { id: "flight_attendant", label: "Flight attendant", note: "Standard on heavy and larger" },
    { id: "wifi", label: "Wi-Fi required", note: "Only Wi-Fi equipped aircraft quote" },
  ],
  airliner: [
    { id: "catering", label: "Catering", note: "Meal service for the full cabin" },
    { id: "ground_transport", label: "Group ground transport", note: "Coaches at both ends" },
    { id: "private_terminal", label: "Private terminal", note: "Skip the main terminal where available" },
    { id: "custom_branding", label: "Cabin branding", note: "Headrest covers, menus and more" },
    { id: "wifi", label: "Wi-Fi required", note: "Only Wi-Fi equipped aircraft quote" },
  ],
  cargo: [
    { id: "pickup", label: "Pickup at origin", note: "Truck from your door to the aircraft" },
    { id: "delivery", label: "Delivery at destination", note: "Truck from the aircraft to your door" },
    { id: "customs", label: "Customs brokerage", note: "Import and export clearance" },
    { id: "onboard_courier", label: "Onboard courier", note: "An attendant travels with the shipment" },
    { id: "insurance", label: "Cargo insurance", note: "Quoted on the declared value" },
  ],
};

export const ADDON_LABEL: Record<string, string> = Object.fromEntries(
  Object.values(ADDONS_BY_SERVICE).flat().map((a) => [a.id, a.label]),
);

export type Faq = { q: string; a: string };

export type ServiceLine = {
  kind: ServiceKind;
  slug: string;            // URL path, no leading slash
  name: string;
  nav: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  eyebrow: string;
  headline: string;
  intro: string;
  heroImage: string | null;
  points: { title: string; body: string }[];
  uses: string[];
  faqs: Faq[];
};

export const SERVICE_LINES: ServiceLine[] = [
  {
    kind: "jet",
    slug: "private-jet-charter",
    name: "Private jet charter",
    nav: "Private jets",
    seoTitle: "Private Jet Charter | Book a Whole Jet On Demand",
    seoDescription: "Charter a private jet from light jets to ultra long range. Pick your route, see an estimate for every class and get quotes from FAA Part 135 operators.",
    keywords: ["private jet charter", "charter a private jet", "private jet rental", "Dallas private jet charter", "on demand private jet"],
    eyebrow: "Private jet charter",
    headline: "Book a private jet on demand.",
    intro: "Light jets to ultra long range. Choose a class, see an estimate for your route and get quotes from certificated operators, usually within hours.",
    heroImage: "/images/hero-g700-1280.webp",
    points: [
      { title: "Six classes", body: "Light, midsize, super midsize, heavy, ultra long range and VIP airliners." },
      { title: "Estimates up front", body: "Flight time and a starting price for every class before you send a request." },
      { title: "Part 135 operators only", body: "Every quote names the certificated operator holding operational control." },
      { title: "One trip page", body: "Quotes, chat, manifest and documents in one place." },
    ],
    uses: ["Business trips with same day returns", "Family travel and holidays", "Multi city roadshows", "Last minute and one way flights"],
    faqs: [
      { q: "How much does it cost to charter a private jet?", a: "Pricing depends on the aircraft class and flight time. EXJET shows an estimate for each class from starting hourly rates, for example from $6,500 an hour for midsize and super midsize jets before 7.5% federal excise tax. Operators then quote the final all in price." },
      { q: "How fast can I get a quote?", a: "Our desk targets a first quote within 2 hours of a complete request. Simple domestic trips are often quoted sooner." },
      { q: "Who operates my flight?", a: "An FAA Part 135 certificated operator named on your quote and contract. EXJET is the booking platform and does not operate aircraft." },
      { q: "Can I book one way?", a: "Yes. Choose one way, round trip or multi leg on the booking form. One way pricing can include positioning, which the quote shows." },
      { q: "Can I bring my pet?", a: "Most operators allow pets in the cabin. Tell us on the trip details step and the quote confirms the aircraft accepts them." },
    ],
  },
  {
    kind: "airliner",
    slug: "airliner-charter",
    name: "Airliner charter",
    nav: "Group charter",
    seoTitle: "Airliner Charter | Group Charter Flights for 50 to 450 Passengers",
    seoDescription: "Charter a full airliner for teams, tours, events and corporate groups. Regional jets to Boeing 777s, quoted by certificated airlines and charter operators.",
    keywords: ["airliner charter", "group charter flight", "charter a Boeing 737", "sports team charter", "corporate group charter"],
    eyebrow: "Airliner charter",
    headline: "Charter an airliner for your whole group.",
    intro: "Regional jets to large widebodies for sports teams, tours, events and corporate travel. One request, quotes from certificated carriers.",
    heroImage: null,
    points: [
      { title: "50 to 450 seats", body: "Regional, narrowbody, long range narrowbody, widebody and large widebody." },
      { title: "Your schedule", body: "Fly when the group is ready, from the airports that suit you." },
      { title: "Certificated carriers", body: "Part 121 and Part 135 carriers and foreign air carriers with the right authority." },
      { title: "Group details handled", body: "Manifest, catering, ground transport and cabin branding on one request." },
    ],
    uses: ["Sports teams and fans", "Tours, cruises and incentive trips", "Conferences and corporate events", "Government and humanitarian moves"],
    faqs: [
      { q: "How many passengers can an airliner charter carry?", a: "From about 50 on a regional jet to more than 400 on a large widebody such as a Boeing 777 or 747. Pick a class and the booking form checks your group fits." },
      { q: "How far ahead should I book?", a: "Large aircraft book out early around big events. Four to eight weeks gives the widest choice, though short notice requests are quoted when aircraft are available." },
      { q: "Who operates the flight?", a: "A certificated air carrier with authority for the route, named on your quote and contract. EXJET arranges the booking and does not operate aircraft." },
      { q: "How is an airliner charter priced?", a: "By aircraft, flight time, positioning and ground costs such as handling and landing fees. Quotes are all in and list taxes and fees before you accept." },
    ],
  },
  {
    kind: "cargo",
    slug: "air-cargo-charter",
    name: "Air cargo charter",
    nav: "Air cargo",
    seoTitle: "Air Cargo Charter | Dedicated Freighter Flights Worldwide",
    seoDescription: "Charter a dedicated freighter for urgent, oversize or high value cargo. Express aircraft to Boeing 747s and An-124s, with pickup, customs and delivery.",
    keywords: ["air cargo charter", "cargo charter flight", "freighter charter", "AOG charter", "outsize cargo charter"],
    eyebrow: "Air cargo charter",
    headline: "A whole freighter for your shipment.",
    intro: "Express aircraft for urgent parts to 747s and An-124s for outsize loads. Send the route, weight and dimensions and get quotes from cargo operators.",
    heroImage: null,
    points: [
      { title: "3,000 to 260,000 lb", body: "Express, turboprop, narrowbody, widebody, heavy and outsize freighters." },
      { title: "Door to door", body: "Pickup, customs brokerage and delivery on the same request." },
      { title: "Dangerous goods", body: "Declare DG and temperature needs up front so only qualified operators quote." },
      { title: "Fast first quotes", body: "Urgent AOG and production line moves are worked first." },
    ],
    uses: ["AOG and urgent spare parts", "Automotive and production line moves", "Oversize and energy equipment", "Perishables, pharma and humanitarian aid"],
    faqs: [
      { q: "What does an air cargo charter cost?", a: "It depends on the aircraft, distance, positioning and handling at both ends. Send weight, pieces and dimensions with your route and operators quote the full price." },
      { q: "What information do you need to quote?", a: "Origin and destination, ready date, total weight, number of pieces, the largest piece's dimensions, what the cargo is and whether it is dangerous goods or temperature controlled." },
      { q: "Can you handle customs?", a: "Yes. Add customs brokerage on the shipment details step and the quote includes clearance at origin and destination where needed." },
      { q: "Who operates the flight?", a: "A certificated cargo operator with authority for the route, named on your quote and contract. EXJET arranges the charter and does not operate aircraft." },
    ],
  },
];

export function serviceLine(kind: ServiceKind) {
  return SERVICE_LINES.find((s) => s.kind === kind)!;
}

export function parseService(v: unknown): ServiceKind {
  return v === "airliner" || v === "cargo" ? v : "jet";
}

export type CargoDetails = { weightLb: number; pieces: number; length: number; width: number; height: number; commodity: string; dg: boolean; temp: boolean };

export const SERVICE_LABEL: Record<ServiceKind, string> = { jet: "Private jet charter", airliner: "Group charter", cargo: "Air cargo charter" };

export function cargoSummary(c: CargoDetails | null | undefined) {
  if (!c) return "";
  const dims = c.length > 0 ? `, largest piece ${c.length} x ${c.width} x ${c.height} in` : "";
  const flags = [c.dg && "dangerous goods", c.temp && "temperature controlled"].filter(Boolean).join(", ");
  return `${c.weightLb.toLocaleString()} lb in ${c.pieces} ${c.pieces === 1 ? "piece" : "pieces"}${dims}. ${c.commodity}${flags ? ` (${flags})` : ""}`;
}
