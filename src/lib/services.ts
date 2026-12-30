// The three EXJET service lines. Each has its own landing page, its own
// booking path and its own aircraft classes. Private jet classes live in
// catalog.ts (CATEGORIES) because listings and pricing use them.

import { CLASS_SPECS, usd } from "./pricing";
import { CONCIERGE_SHOWN } from "./site-flags";
export type ServiceKind = "jet" | "airliner" | "cargo";

export type ServiceClass = {
  slug: string;
  name: string;
  short: string;
  examples: string[];
  types: string[];         // types the client can pick as preferred
  seats?: number;          // airliner: typical maximum seats
  payloadLb?: number;      // cargo: typical maximum payload
  volumeCuft?: number;     // cargo: typical usable volume, main and lower deck
  piece?: { l: number; w: number; h: number }; // cargo: largest single piece, inches
  rangeNm: number;
  cruiseKts: number;
  scale: number;           // drawing size on the class card
  bestFor: string;
};

export const AIRLINER_CLASSES: ServiceClass[] = [
  { slug: "regional", name: "Regional", short: "Regional", types: ["CRJ200", "CRJ550", "CRJ700", "CRJ900", "CRJ1000", "ERJ135", "ERJ145", "ERJ170", "ERJ190", "ERJ195"], examples: ["CRJ900", "ERJ145", "ERJ190"], seats: 130, rangeNm: 1800, cruiseKts: 430, scale: 0.7, bestFor: "Teams, wedding parties and short hops into smaller airports" },
  { slug: "narrowbody", name: "Narrow body", short: "Narrow body", types: ["A220", "A320", "B737", "B757"], examples: ["A320", "B737", "B757"], seats: 240, rangeNm: 3500, cruiseKts: 450, scale: 0.82, bestFor: "Sports teams, tours and corporate groups" },
  { slug: "widebody", name: "Wide body", short: "Wide body", types: ["A330", "A340", "A350", "A380", "B747", "B767", "B777", "B787"], examples: ["B767", "B777", "A330"], seats: 500, rangeNm: 7500, cruiseKts: 480, scale: 1, bestFor: "Large groups, events and long haul programs" },
];

export const CARGO_CLASSES: ServiceClass[] = [
  { slug: "narrowbody-freighter", name: "Narrow body freighter", short: "Narrow body", types: ["B737-400F", "B737-800BCF", "B757-200F", "A321P2F"], examples: ["B737-800BCF", "B757-200F", "A321P2F"], payloadLb: 87000, volumeCuft: 6600, piece: { l: 238, w: 125, h: 80 }, rangeNm: 2500, cruiseKts: 450, scale: 0.82, bestFor: "Full pallet loads, e-commerce and automotive parts" },
  { slug: "widebody-freighter", name: "Wide body freighter", short: "Wide body", types: ["B767-300F", "A330-200F", "A330P2F", "MD-11F", "B777F", "B747-400F", "B747-8F"], examples: ["B767-300F", "B777F", "B747-8F"], payloadLb: 300000, volumeCuft: 30000, piece: { l: 480, w: 125, h: 118 }, rangeNm: 4400, cruiseKts: 470, scale: 1, bestFor: "Main deck pallets, perishables, livestock and project cargo" },
  { slug: "outsize", name: "Outsize freighter", short: "Outsize", types: ["An-124"], examples: ["An-124"], payloadLb: 260000, volumeCuft: 35000, piece: { l: 1400, w: 252, h: 170 }, rangeNm: 2900, cruiseKts: 430, scale: 1, bestFor: "Oversize machinery, energy equipment and heavy vehicles" },
];

export function classesFor(kind: ServiceKind): ServiceClass[] {
  return kind === "airliner" ? AIRLINER_CLASSES : kind === "cargo" ? CARGO_CLASSES : [];
}

export function serviceClassName(kind: ServiceKind, slug: string | null | undefined) {
  if (!slug) return null;
  return classesFor(kind).find((c) => c.slug === slug)?.name ?? null;
}

const ALL_ADDONS: Record<ServiceKind, { id: string; label: string; note: string }[]> = {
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

// Dec 25 2026 (EXJET: "Leave the website just for jet charter empty legs and membership and aircraft
// sales and acquisitions for now"): the two car add ons on a charter request are hidden, not deleted,
// with the concierge. They come back with CONCIERGE_SHOWN.
const CAR_ADDONS = new Set(["car_departure", "car_arrival"]);
export const ADDONS_BY_SERVICE: Record<ServiceKind, { id: string; label: string; note: string }[]> = {
  ...ALL_ADDONS,
  jet: ALL_ADDONS.jet.filter((a) => CONCIERGE_SHOWN || !CAR_ADDONS.has(a.id)),
};

// Labels cover every add on, hidden ones too, so older requests still read correctly.
export const ADDON_LABEL: Record<string, string> = Object.fromEntries(
  Object.values(ALL_ADDONS).flat().map((a) => [a.id, a.label]),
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
  heroAlt?: string;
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
    intro: "Light jets to ultra long range. Quoted within hours.",
    heroImage: "/images/hero-g700-1280.webp",
    heroAlt: "Gulfstream G700 in flight over turquoise water",
    points: [
      { title: "Six classes", body: "Light to VIP airliner." },
      { title: "Estimates up front", body: "Flight time and price before you ask." },
      { title: "Part 135 only", body: "Every quote names the operator." },
      { title: "One trip page", body: "Quotes, manifest and documents." },
    ],
    uses: ["Business trips with same day returns", "Family travel and holidays", "Multi city roadshows", "Last minute and one way flights"],
    faqs: [
      { q: "How much does it cost to charter a private jet?", a: `By class and flight time. Midsize from ${usd(CLASS_SPECS.midsize.ratePerHour)} an hour before 7.5% FET.` },
      { q: "How fast can I get a quote?", a: "Within 2 hours of a complete request." },
      { q: "Who operates my flight?", a: "The FAA Part 135 operator named on your quote." },
      { q: "Can I book one way?", a: "Yes. One way, round trip or multi leg." },
      { q: "Can I bring my pet?", a: "Most aircraft accept pets. Note it in trip details." },
    ],
  },
  {
    kind: "airliner",
    slug: "group-charter",
    name: "Group charter",
    nav: "Group charter",
    seoTitle: "Group Charter | Airliner Charter Flights for 50 to 450 Passengers",
    seoDescription: "Charter a full airliner for teams, tours, events and corporate groups. Regional jets to the Boeing 777 and Airbus A380, quoted by certificated airlines and charter operators.",
    keywords: ["airliner charter", "group charter flight", "charter a Boeing 737", "sports team charter", "corporate group charter"],
    eyebrow: "Group charter",
    headline: "Charter an airliner for your whole group.",
    intro: "Regional, narrow body and wide body. 50 to 450 seats.",
    heroImage: null,
    points: [
      { title: "50 to 450 seats", body: "Regional to wide body." },
      { title: "Your schedule", body: "Your times, your airports." },
      { title: "Certificated carriers", body: "Part 121 and Part 135." },
      { title: "One request", body: "Manifest, catering, ground, branding." },
    ],
    uses: ["Sports teams and fans", "Tours, cruises and incentive trips", "Conferences and corporate events", "Government and humanitarian moves"],
    faqs: [
      { q: "How many passengers can an airliner charter carry?", a: "About 50 on a CRJ200 to about 500 on a wide body." },
      { q: "How far ahead should I book?", a: "Four to eight weeks. Short notice on request." },
      { q: "Who operates the flight?", a: "The certificated carrier named on your quote." },
      { q: "How is an airliner charter priced?", a: "All in: aircraft, positioning, fees and taxes." },
    ],
  },
  {
    kind: "cargo",
    slug: "cargo-charter",
    name: "Cargo charter",
    nav: "Cargo charter",
    seoTitle: "Cargo Charter | Dedicated Freighter Flights Worldwide",
    seoDescription: "Charter a dedicated freighter for urgent, oversize or high value cargo. Boeing 737 to 747 and 777 freighters, and the An-124, with pickup, customs and delivery.",
    keywords: ["air cargo charter", "cargo charter flight", "freighter charter", "AOG charter", "outsize cargo charter"],
    eyebrow: "Cargo charter",
    headline: "A whole freighter for your shipment.",
    intro: "B737 to B747 freighters. Door to door.",
    heroImage: null,
    points: [
      { title: "To 300,000 lb", body: "Narrow body to outsize." },
      { title: "Door to door", body: "Pickup, customs, delivery." },
      { title: "Dangerous goods", body: "Qualified operators only." },
      { title: "AOG first", body: "Urgent moves worked first." },
    ],
    uses: ["AOG and urgent spare parts", "Automotive and production line moves", "Oversize and energy equipment", "Perishables, pharma and humanitarian aid"],
    faqs: [
      { q: "What does an air cargo charter cost?", a: "By aircraft, distance and handling. Quoted all in." },
      { q: "What information do you need to quote?", a: "Route, ready date, weight, pieces, dimensions, commodity." },
      { q: "Can you handle customs?", a: "Yes. Add customs brokerage to the request." },
      { q: "Who operates the flight?", a: "The certificated operator named on your quote." },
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
