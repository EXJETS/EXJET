// Reference data for the marketplace. Aircraft, operators and listings live
// in the database; this file holds the fixed taxonomy they are filed under.

export type CategorySlug = "light" | "midsize" | "super-midsize" | "heavy" | "ultra-long-range" | "vip";

export type Category = {
  slug: CategorySlug;
  name: string;
  short: string;
  seats: string;
  range: string;
  bestFor: string;
  types: string[];
};

export const CATEGORIES: Category[] = [
  {
    slug: "light",
    name: "Light",
    short: "Light jet",
    seats: "5 to 7 seats",
    range: "Up to about 2,000 nm",
    bestFor: "Regional trips of up to three hours",
    types: ["Phenom 300", "Citation CJ3", "Citation CJ4"],
  },
  {
    slug: "midsize",
    name: "Midsize",
    short: "Midsize jet",
    seats: "7 to 9 seats",
    range: "About 2,000 to 3,000 nm",
    bestFor: "Two to four hour trips with a stand up cabin",
    types: ["Citation XLS+", "Citation XLS", "Citation Excel", "Citation XL", "Citation Latitude", "Legacy 450", "Praetor 500"],
  },
  {
    slug: "super-midsize",
    name: "Super midsize",
    short: "Super midsize jet",
    seats: "8 to 10 seats",
    range: "About 3,000 to 3,500 nm",
    bestFor: "Coast to coast nonstop",
    types: [
      "Challenger 300", "Challenger 350", "Challenger 3500", "Citation X", "Citation X+",
      "Citation Sovereign", "Citation Sovereign+", "Citation Longitude", "Gulfstream G280",
      "Legacy 500", "Praetor 600",
    ],
  },
  {
    slug: "heavy",
    name: "Heavy",
    short: "Heavy jet",
    seats: "10 to 14 seats",
    range: "About 3,500 to 4,500 nm",
    bestFor: "Transatlantic with one stop, large groups",
    types: [
      "Gulfstream G450", "Falcon 2000", "Challenger 605", "Challenger 604", "Challenger 650",
      "Gulfstream GIV-SP", "Gulfstream G350", "Falcon 900", "Legacy 600", "Legacy 650",
    ],
  },
  {
    slug: "ultra-long-range",
    name: "Ultra long range",
    short: "Ultra long range jet",
    seats: "12 to 16 seats",
    range: "5,500 nm and beyond",
    bestFor: "Intercontinental nonstop",
    types: [
      "Gulfstream G550", "Gulfstream G650", "Gulfstream GV", "Gulfstream G500", "Gulfstream G700",
      "Gulfstream G800", "Global Express", "Global 5000", "Global 6000", "Global 6500", "Global 7500",
      "Global 8000", "Falcon 6X", "Falcon 7X", "Falcon 8X",
    ],
  },
  {
    slug: "vip",
    name: "VIP",
    short: "VIP airliner",
    seats: "16 to 50+ seats",
    range: "Varies by configuration",
    bestFor: "Delegations, teams and executive groups",
    types: ["Boeing Business Jet", "Airbus ACJ", "Lineage 1000", "Challenger 850", "Challenger 800"],
  },
];

export const APPROVED_TYPES = CATEGORIES.flatMap((c) => c.types.map((t) => ({ type: t, category: c.slug })));

export function getCategory(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug);
}
export function categoryName(slug: string | null | undefined) {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? "Any category";
}
export function categoryForType(type: string): CategorySlug | undefined {
  return APPROVED_TYPES.find((t) => t.type === type)?.category;
}

export const AMENITIES = [
  "Wi-Fi", "Starlink", "Stand up cabin", "Full galley", "Enclosed lavatory", "Divan",
  "Flat bed seats", "Pet friendly", "Baggage access in flight", "Flight attendant",
] as const;

export const SAFETY_TIERS = ["Platinum", "Gold+", "Gold", "Not rated"] as const;

export type ServiceSlug = "private-jet-charter" | "airliner-charter" | "air-cargo-charter";

export type Service = {
  slug: ServiceSlug;
  name: string;
  tagline: string;
  summary: string;
  inbox: "charter" | "sales";
  points: string[];
  fields: { name: string; label: string; type?: "text" | "number" | "date" | "select" | "textarea"; options?: string[] }[];
};

// EXJET's three service lines for now. Landing page copy lives in services.ts.
export const SERVICES: Service[] = [
  { slug: "private-jet-charter", name: "Private jet charter", tagline: "Book a whole jet, one way, round trip or multi leg.", summary: "Light jets to ultra long range, quoted by FAA Part 135 operators.", inbox: "charter", points: [], fields: [] },
  { slug: "airliner-charter", name: "Airliner charter", tagline: "A full airliner for teams, tours and corporate groups.", summary: "Regional jets to large widebodies, quoted by certificated carriers.", inbox: "charter", points: [], fields: [] },
  { slug: "air-cargo-charter", name: "Air cargo charter", tagline: "A dedicated freighter for urgent, oversize or high value cargo.", summary: "Express aircraft to 747s and An-124s, with pickup, customs and delivery.", inbox: "charter", points: [], fields: [] },
];

export function getService(slug: string) {
  return SERVICES.find((s) => s.slug === slug);
}

export function inboxAddress(inbox: "charter" | "sales") {
  return inbox === "charter"
    ? process.env.CHARTER_INBOX || "charter@exjet.com"
    : process.env.SALES_INBOX || "sales@exjet.com";
}

export const TERMS_VERSION = "2026-12-10";
