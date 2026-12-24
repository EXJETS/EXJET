import type { InquiryField } from "@/components/forms/InquiryForm";

// EXJET concierge (Dec 23 2026, EXJET: "EXJET is like an OTA but for uhnwi so there needs to be
// a hotels rental cars and chauffeur service", then "Think of it like a consierge").
// Jets lead. Hotels, rental cars and chauffeur are arranged by the desk on request: the client
// says what they want, EXJET comes back with options. No live rates, no availability grids and
// no partner names until a real supplier feed is connected.
// Vehicle rules from EXJET (Nov 20 2026): chauffeur and rental cars 2022 or newer; rental cars
// premium, luxury, performance and exotic only; chauffeur from the accepted list below.

export type ConciergeKey = "hotels" | "cars" | "chauffeur" | "bundle";
export type Concierge = {
  key: ConciergeKey;
  /** Inquiry topic: routes the request to the desk (see forms/actions.ts). */
  topic: string;
  label: string;
  tab: string;
  href: string;
  icon: string;
  line: string;
  title: string;
  intro: string;
  points: [string, string, string][];
  fields: (p: Prefill) => InquiryField[];
  faq: { q: string; a: string }[];
};

/** Filled from a trip: ?trip=EXJ-123&near=KASE&in=2027-01-08&out=2027-01-12 */
export type Prefill = { trip?: string; near?: string; in?: string; out?: string; pax?: string };

export const CHAUFFEUR_VEHICLES = [
  "Mercedes S-Class", "Mercedes E-Class", "Mercedes GLS", "Mercedes GLE", "Mercedes V-Class",
  "BMW 7 Series", "BMW 5 Series", "BMW X7", "BMW X5",
  "Audi A8", "Audi A7", "Audi A6", "Audi Q8", "Audi Q7",
  "Cadillac Escalade", "Lincoln Navigator", "GMC Yukon", "Chevrolet Suburban", "Chevrolet Tahoe", "Ford Expedition",
  "Range Rover", "Range Rover Sport", "Porsche Panamera", "Porsche Cayenne",
  "Bentley Flying Spur", "Bentley Bentayga", "Rolls-Royce Ghost", "Rolls-Royce Cullinan", "Rolls-Royce Phantom",
];

const VEHICLE_CHOICE = ["Executive sedan", "Executive SUV", "Sprinter or V-Class", "Rolls-Royce or Bentley", "No preference"];

export const CONCIERGE: Concierge[] = [
  {
    key: "hotels", topic: "hotel", label: "Hotels", tab: "Hotels", href: "/hotels", icon: "bed",
    line: "Suites, resorts and private villas, held for your dates.",
    title: "The right suite, held for your arrival.",
    intro: "Tell us the city, the dates and how you like to stay. The desk comes back with a short list and holds the one you choose.",
    points: [
      ["bed", "Suites, resorts and villas.", "Chosen for the stay, not the rate."],
      ["clock", "Early check in, late check out.", "Asked for on every request."],
      ["plane", "Timed to your flight.", "Arrival and departure match the trip."],
    ],
    fields: (p) => [
      { name: "destination", label: "City or hotel", required: true, defaultValue: p.near, wide: true },
      { name: "check_in", label: "Check in", type: "date", required: true, defaultValue: p.in },
      { name: "check_out", label: "Check out", type: "date", required: true, defaultValue: p.out },
      { name: "guests", label: "Guests", type: "number", defaultValue: p.pax || "2" },
      { name: "rooms", label: "Rooms or suites", type: "number", defaultValue: "1" },
      { name: "stay", label: "Kind of stay", type: "select", options: ["Hotel suite", "Resort", "Private villa or residence", "No preference"] },
      { name: "budget", label: "Nightly budget (optional)", type: "select", options: ["Under $1,000", "$1,000 to $3,000", "$3,000 to $10,000", "Over $10,000", "No limit"] },
    ],
    faq: [
      { q: "How fast do I hear back?", a: "The desk replies with options by email, usually the same day. Holds follow the hotel's own terms." },
      { q: "Who do I pay?", a: "The hotel, on its own terms and rate, which you see before anything is held. Nothing is charged by sending a request." },
      { q: "Can I add a stay to a flight?", a: "Yes. Open your trip and choose Add a hotel: the city and dates come from the flight." },
    ],
  },
  {
    key: "cars", topic: "car-rental", label: "Rental cars", tab: "Cars", href: "/rental-cars", icon: "key",
    line: "Luxury, performance and exotic cars, delivered to the aircraft.",
    title: "Your car, waiting at the aircraft.",
    intro: "Premium, luxury, performance and exotic cars, 2022 or newer. Delivered to the FBO, your hotel or your door.",
    points: [
      ["key", "2022 or newer.", "Premium to exotic only, clean title."],
      ["pin", "Delivered to the aircraft.", "Or to your hotel or home."],
      ["shield", "Checked before it reaches you.", "Vehicle history reviewed on every car."],
    ],
    fields: (p) => [
      { name: "pickup", label: "Delivery to (airport, FBO or address)", required: true, defaultValue: p.near, wide: true },
      { name: "pickup_date", label: "From", type: "date", required: true, defaultValue: p.in },
      { name: "return_date", label: "Until", type: "date", required: true, defaultValue: p.out },
      { name: "car_class", label: "Car", type: "select", options: ["Luxury sedan", "Luxury SUV", "Performance", "Exotic", "Convertible", "No preference"] },
      { name: "drivers", label: "Drivers", type: "number", defaultValue: "1" },
      { name: "make_model", label: "Make or model in mind (optional)", wide: true },
    ],
    faq: [
      { q: "Which cars do you arrange?", a: "Premium, luxury, performance and exotic cars, model year 2022 or newer, with a clean title." },
      { q: "Who do I rent from?", a: "The rental provider named in your options. You see its terms, deposit and insurance needs before you confirm." },
      { q: "Do I need anything to drive?", a: "A valid driver's license, and the insurance and age the provider asks for. The desk tells you before you confirm." },
    ],
  },
  {
    key: "chauffeur", topic: "chauffeur", label: "Chauffeur", tab: "Chauffeur", href: "/chauffeur", icon: "car",
    line: "Planeside transfers and drivers by the hour, 2022 or newer.",
    title: "Met at the aircraft. Driven to the door.",
    intro: "Airport and FBO transfers, point to point and drivers by the hour. Executive vehicles, 2022 or newer.",
    points: [
      ["plane", "Planeside and FBO pickup.", "Timed to wheels down."],
      ["clock", "By the hour or the day.", "One driver for the whole visit."],
      ["car", "Executive vehicles only.", "2022 or newer, from an accepted list."],
    ],
    fields: (p) => [
      { name: "ride", label: "Service", type: "select", required: true, options: ["Airport or FBO transfer", "Point to point", "By the hour", "Full day at your disposal"] },
      { name: "pickup", label: "Pickup", required: true, defaultValue: p.near },
      { name: "dropoff", label: "Drop off" },
      { name: "date", label: "Date", type: "date", required: true, defaultValue: p.in },
      { name: "time", label: "Pickup time", type: "time" },
      { name: "passengers", label: "Passengers", type: "number", defaultValue: p.pax || "2" },
      { name: "bags", label: "Bags", type: "number", defaultValue: "2" },
      { name: "vehicle", label: "Vehicle", type: "select", options: VEHICLE_CHOICE },
    ],
    faq: [
      { q: "Which vehicles?", a: `2022 or newer, from an accepted list: ${CHAUFFEUR_VEHICLES.join(", ")}.` },
      { q: "Can the driver meet the aircraft?", a: "Where the FBO allows it, yes. Otherwise the driver waits at the FBO door at wheels down." },
      { q: "Who do I pay?", a: "The chauffeur company in your options, at the fare you see before you confirm. Nothing is charged by sending a request." },
    ],
  },
];

// Trip bundle (Dec 24 2026, EXJET: "add bundle"): the jet plus a hotel, rental car and chauffeur
// in one request, the way travel sites sell packages. No bundle price or discount is set, so none
// is shown; the desk quotes each part with its own price and terms.
const CLASS_CHOICE = ["Any jet that fits", "Light", "Midsize", "Super midsize", "Heavy", "Ultra long range"];
export const BUNDLE: Concierge = {
  key: "bundle", topic: "bundle", label: "Trip bundle", tab: "Bundle", href: "/trip-bundle", icon: "bell",
  line: "Jet, hotel, rental car and chauffeur in one request.",
  title: "The whole trip, in one request.",
  intro: "The jet, the suite, the car and the driver. Tell us once. The desk arranges every part and sends one set of options.",
  points: [
    ["plane", "Jet first.", "Quoted by rated operators, as always."],
    ["bell", "One request, one desk.", "Hotel, car and driver timed to the flight."],
    ["check", "You choose each part.", "Every option shows its own price and terms."],
  ],
  fields: (p) => [
    ...(p.trip ? [
      { name: "destination", label: "Destination", required: true, defaultValue: p.near, wide: true, section: "Your trip" },
      { name: "arrive", label: "Arriving", type: "date" as const, required: true, defaultValue: p.in },
      { name: "leave", label: "Leaving", type: "date" as const, defaultValue: p.out },
    ] : [
      { name: "from", label: "From (city or airport)", required: true, section: "The flight" },
      { name: "to", label: "To (city or airport)", required: true, defaultValue: p.near },
      { name: "depart", label: "Depart", type: "date" as const, required: true, defaultValue: p.in },
      { name: "return", label: "Return (optional)", type: "date" as const, defaultValue: p.out },
      { name: "passengers", label: "Passengers", type: "number" as const, required: true, defaultValue: p.pax || "2" },
      { name: "jet", label: "Jet", type: "select" as const, options: CLASS_CHOICE },
    ]),
    { name: "hotel", label: "Hotel", type: "checkbox", defaultValue: "Yes", section: "Add to the trip" },
    { name: "car", label: "Rental car", type: "checkbox", defaultValue: "Yes" },
    { name: "chauffeur", label: "Chauffeur", type: "checkbox", defaultValue: "Yes" },
    { name: "stay", label: "Kind of stay", type: "select", options: ["Hotel suite", "Resort", "Private villa or residence", "No preference"], section: "How you like it" },
    { name: "car_class", label: "Car", type: "select", options: ["Luxury sedan", "Luxury SUV", "Performance", "Exotic", "Convertible", "No preference"] },
    { name: "vehicle", label: "Chauffeur vehicle", type: "select", options: VEHICLE_CHOICE },
    { name: "rooms", label: "Rooms or suites", type: "number", defaultValue: "1" },
  ],
  faq: [
    { q: "What is in a trip bundle?", a: "Your jet plus any of a hotel, a rental car and a chauffeur, sent as one request to one desk." },
    { q: "Is a bundle cheaper?", a: "Each part is quoted at its own price and terms, shown before you confirm. Nothing is charged by sending a request." },
    { q: "Can I bundle a flight I already requested?", a: "Yes. Open the trip and choose Add the full bundle. The city and dates come from the flight." },
    { q: "Can I confirm only some parts?", a: "Yes. Confirm the jet alone, or any part with it. Each part stands on its own terms." },
  ],
};

export const CONCIERGE_TOPICS = Object.fromEntries([...CONCIERGE, BUNDLE].map((c) => [c.topic, c.label])) as Record<string, string>;
export const conciergeByKey = (k: ConciergeKey) => [...CONCIERGE, BUNDLE].find((c) => c.key === k)!;
/** Parts of a bundle sent from the jet booking flow (Passenger step). */
export const BUNDLE_PARTS = [
  { id: "hotel", label: "Hotel", note: "Suite or villa at the destination", icon: "bed", topic: "hotel" },
  { id: "car", label: "Rental car", note: "Delivered to the aircraft", icon: "key", topic: "car-rental" },
  { id: "chauffeur", label: "Chauffeur", note: "Planeside pickup and drop off", icon: "car", topic: "chauffeur" },
] as const;

/** How a concierge request works: shown on every concierge page. */
export const CONCIERGE_STEPS = [
  { icon: "mail", title: "Tell us", body: "Where, when and how you like it. A sentence is enough." },
  { icon: "search", title: "We arrange", body: "The desk comes back with a short list, each with its price and terms." },
  { icon: "check", title: "You choose", body: "Confirm the one you want. It joins your trip." },
];

export const CONCIERGE_FINE = "EXJET arranges hotels, cars and chauffeurs as your agent. Each is provided by an independent company on its own terms and rate, shown to you before you confirm. Nothing is held or charged by sending a request.";

/** Links that add a service to a flight, from the trip page. */
export function prefillHref(c: Concierge, p: Prefill) {
  const qs = new URLSearchParams(Object.entries(p).filter(([, v]) => v) as [string, string][]);
  const s = qs.toString();
  return `${c.href}${s ? `?${s}` : ""}#request`;
}

export function readPrefill(sp: Record<string, string | string[] | undefined>): Prefill {
  const one = (k: string, re: RegExp) => { const v = sp[k]; return typeof v === "string" && re.test(v) ? v : undefined; };
  return {
    trip: one("trip", /^[A-Z]{3}-[A-Z0-9]{4,10}$/),
    near: one("near", /^[A-Za-z0-9 ,.'()-]{2,80}$/),
    in: one("in", /^\d{4}-\d{2}-\d{2}$/),
    out: one("out", /^\d{4}-\d{2}-\d{2}$/),
    pax: one("pax", /^\d{1,2}$/),
  };
}
