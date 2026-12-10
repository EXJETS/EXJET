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
    types: ["Citation Excel", "Citation XL", "Citation XLS", "Citation Latitude", "Legacy 450", "Praetor 500"],
  },
  {
    slug: "super-midsize",
    name: "Super Midsize",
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
      "Challenger 604", "Challenger 605", "Challenger 650", "Gulfstream GIV-SP", "Gulfstream G350",
      "Gulfstream G450", "Falcon 2000", "Falcon 900", "Legacy 600", "Legacy 650",
    ],
  },
  {
    slug: "ultra-long-range",
    name: "Ultra Long Range",
    short: "Ultra long range jet",
    seats: "12 to 16 seats",
    range: "5,500 nm and beyond",
    bestFor: "Intercontinental nonstop",
    types: [
      "Gulfstream GV", "Gulfstream G500", "Gulfstream G550", "Gulfstream G650", "Gulfstream G700",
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
    types: ["Challenger 800", "Challenger 850", "Lineage 1000", "Boeing Business Jet", "Airbus ACJ"],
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

export type ServiceSlug =
  | "charter" | "dry-lease" | "fractional" | "acmi" | "sales-acquisition" | "parts" | "insurance" | "aviation-ai";

export type Service = {
  slug: ServiceSlug;
  name: string;
  tagline: string;
  summary: string;
  inbox: "charter" | "sales";
  points: string[];
  fields: { name: string; label: string; type?: "text" | "number" | "date" | "select" | "textarea"; options?: string[] }[];
};

export const SERVICES: Service[] = [
  {
    slug: "charter",
    name: "Charter",
    tagline: "Book a whole jet, one way, round trip or multi leg.",
    summary: "Search the marketplace, request quotes from certificated operators and book the aircraft you choose.",
    inbox: "charter",
    points: ["Six categories from light jets to VIP airliners", "Quotes from FAA Part 135 operators", "Trip chat, documents and manifest in one place"],
    fields: [],
  },
  {
    slug: "dry-lease",
    name: "Dry Lease",
    tagline: "Lease an aircraft and fly it under your own operation.",
    summary: "Short and long term dry leases for owners, flight departments and operators who hold operational control.",
    inbox: "sales",
    points: ["Term from 30 days to multi year", "Aircraft only, you provide crew and operational control", "Lease structuring and paperwork support"],
    fields: [
      { name: "aircraftType", label: "Aircraft type or category" },
      { name: "term", label: "Lease term", type: "select", options: ["30 to 90 days", "3 to 12 months", "1 to 3 years", "3 years or more"] },
      { name: "startDate", label: "Desired start", type: "date" },
    ],
  },
  {
    slug: "fractional",
    name: "Fractional",
    tagline: "Own a share and fly a guaranteed number of hours.",
    summary: "Compare fractional programs by share size, hourly cost and fleet before you commit.",
    inbox: "sales",
    points: ["Shares from 1/16 upward", "Program comparison across providers", "Resale and exit planning"],
    fields: [
      { name: "hours", label: "Hours flown per year", type: "number" },
      { name: "category", label: "Preferred category", type: "select", options: ["Light", "Midsize", "Super Midsize", "Heavy", "Ultra Long Range"] },
    ],
  },
  {
    slug: "acmi",
    name: "ACMI",
    tagline: "Aircraft, crew, maintenance and insurance on wet lease.",
    summary: "Capacity for airlines, tour operators and charter programs that need lift without adding aircraft.",
    inbox: "charter",
    points: ["Passenger wet lease", "Block hour pricing", "Short notice and seasonal capacity"],
    fields: [
      { name: "aircraftType", label: "Aircraft type" },
      { name: "blockHours", label: "Block hours per month", type: "number" },
      { name: "startDate", label: "Start date", type: "date" },
    ],
  },
  {
    slug: "sales-acquisition",
    name: "Sales and Acquisition",
    tagline: "Buy or sell a business jet with full transparency.",
    summary: "Approved types only, with ownership proof, mandate and maintenance records checked before a listing goes live.",
    inbox: "sales",
    points: ["Verified listings with times and inspections", "Acquisition search to your mission", "Pre buy and closing coordination"],
    fields: [
      { name: "intent", label: "I want to", type: "select", options: ["Buy an aircraft", "Sell an aircraft"] },
      { name: "aircraftType", label: "Aircraft type" },
      { name: "budget", label: "Budget or asking price (USD)" },
    ],
  },
  {
    slug: "parts",
    name: "Parts",
    tagline: "Source rotables, consumables and AOG parts.",
    summary: "Send a part number and condition, and we route it to suppliers who stock it.",
    inbox: "sales",
    points: ["AOG requests prioritized", "New, overhauled and serviceable", "Trace and certification documents"],
    fields: [
      { name: "partNumber", label: "Part number" },
      { name: "condition", label: "Condition", type: "select", options: ["New", "Overhauled", "Serviceable", "Any"] },
      { name: "aog", label: "Aircraft on ground", type: "select", options: ["No", "Yes"] },
    ],
  },
  {
    slug: "insurance",
    name: "Insurance",
    tagline: "Hull and liability cover for owners and operators.",
    summary: "Request a review of your current cover or a quote for a new aircraft through licensed partners.",
    inbox: "sales",
    points: ["Hull, liability and war risk", "Owner, operator and lessee policies", "Renewal review"],
    fields: [
      { name: "aircraftType", label: "Aircraft type" },
      { name: "use", label: "Use", type: "select", options: ["Private (Part 91)", "Charter (Part 135)", "Lease"] },
      { name: "renewal", label: "Current renewal date", type: "date" },
    ],
  },
  {
    slug: "aviation-ai",
    name: "Aviation AI",
    tagline: "AI built into maintenance, operations and dispatch.",
    summary: "Automation for flight departments and operators: maintenance tracking, trip planning and quoting workflows.",
    inbox: "sales",
    points: ["Maintenance forecasting from records", "Operations and dispatch assistants", "Quote and RFQ automation"],
    fields: [
      { name: "organization", label: "Organization type", type: "select", options: ["Flight department", "Part 135 operator", "MRO", "Other"] },
      { name: "fleetSize", label: "Fleet size", type: "number" },
    ],
  },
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
