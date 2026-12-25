import type { CategorySlug } from "@/lib/catalog";

// STAGING SAMPLE LOTS. Every lot below is a placeholder that shows how the
// auction pages work. None is a real aircraft, seller or bid: tails and serials
// are masked, sellers are fictional, and figures are illustrative only. No bid,
// deposit or payment is taken. Real lots arrive through the Sell your aircraft
// flow after EXJET review.

export type Lot = {
  slug: string; year: number; make: string; model: string; category: CategorySlug;
  tail: string; serial: string; location: string; base: string;
  totalTime: number; landings: number; engines: string; program: string; avionics: string; seats: number;
  reserve: boolean; highBidUsd: number; bids: number; watchers: number; comments: number;
  endsInHours: number; photo?: string; seller: "Private party" | "Dealer";
  take: string; highlights: string[]; equipment: string[]; squawks: string[];
  docs: string[]; thread: { who: string; seller?: boolean; text: string; ago: string }[];
  history: { who: string; usd: number; ago: string }[];
};

export type ClosedLot = {
  slug?: string; year: number; make: string; model: string; category: CategorySlug;
  result: "sold" | "reserve-not-met" | "private"; usd: number | null; bids: number | null; closed: string; sample: boolean; note?: string;
};

const docs = ["Airframe and engine logbooks", "Last major inspection", "Damage history statement", "Engine program statement", "Equipment list"];

export const LOTS: Lot[] = [
  {
    slug: "sample-2016-challenger-350", year: 2016, make: "Bombardier", model: "Challenger 350", category: "super-midsize",
    tail: "N•••KR", serial: "•••5", location: "Scottsdale, AZ", base: "KSDL",
    totalTime: 3100, landings: 2200, engines: "Honeywell HTF7350", program: "Engines on Honeywell MSP", avionics: "Collins Pro Line 21", seats: 9,
    reserve: false, highBidUsd: 11_250_000, bids: 23, watchers: 412, comments: 31, endsInHours: 5.5, seller: "Private party",
    take: "Single owner, Part 91 since new, engines on program. The clean records are the reason this one draws interest.",
    highlights: ["Single owner since new", "Engines on Honeywell MSP", "Gogo AVANCE L5 Wi-Fi", "Hangared since delivery"],
    equipment: ["Dual FMS", "Synthetic vision", "Heads up display", "Satellite phone"], squawks: ["Minor wear on aft divan fabric", "Galley drawer latch replaced"],
    docs, thread: [
      { who: "Bidder 18", text: "Is the next major inspection scheduled?", ago: "2 days ago" },
      { who: "Seller", seller: true, text: "Yes, shown in the inspection records with the due date.", ago: "2 days ago" },
      { who: "Bidder 41", text: "Will the aircraft be available for a pre buy at the seller's shop?", ago: "1 day ago" },
    ],
    history: [{ who: "Bidder 41", usd: 11_250_000, ago: "38 min ago" }, { who: "Bidder 18", usd: 11_000_000, ago: "3 hours ago" }, { who: "Bidder 7", usd: 10_750_000, ago: "1 day ago" }],
  },
  {
    slug: "sample-2009-citation-x", year: 2009, make: "Cessna", model: "Citation X", category: "super-midsize",
    tail: "N•••TX", serial: "•••8", location: "Dallas, TX", base: "KADS",
    totalTime: 6200, landings: 4100, engines: "Rolls-Royce AE3007C1", program: "Engines on Rolls-Royce CorporateCare", avionics: "Honeywell Primus 2000", seats: 8,
    reserve: true, highBidUsd: 2_150_000, bids: 14, watchers: 233, comments: 12, endsInHours: 29, seller: "Dealer",
    take: "Fast cabin with engines on program. Reserve not yet met.",
    highlights: ["Engines on CorporateCare", "Winglets", "Refreshed interior", "ADS-B Out"],
    equipment: ["Dual FMS", "TCAS II", "EGPWS", "Satellite phone"], squawks: ["Paint touch ups on leading edges"],
    docs, thread: [{ who: "Bidder 3", text: "Any damage history?", ago: "4 hours ago" }, { who: "Seller", seller: true, text: "None. The statement is in the documents.", ago: "3 hours ago" }],
    history: [{ who: "Bidder 3", usd: 2_150_000, ago: "1 hour ago" }, { who: "Bidder 22", usd: 2_050_000, ago: "6 hours ago" }],
  },
  {
    slug: "sample-2018-phenom-300", year: 2018, make: "Embraer", model: "Phenom 300", category: "light",
    tail: "N•••PE", serial: "•••2", location: "Fort Lauderdale, FL", base: "KFXE",
    totalTime: 2100, landings: 1900, engines: "Pratt & Whitney PW535E", program: "Engines on ESP Gold", avionics: "Garmin Prodigy", seats: 7,
    reserve: true, highBidUsd: 5_900_000, bids: 9, watchers: 188, comments: 7, endsInHours: 74, seller: "Private party",
    take: "Low time, engines on ESP Gold, Prodigy flight deck.",
    highlights: ["Engines on ESP Gold", "Belted lavatory", "Single pilot certified"],
    equipment: ["Synthetic vision", "Weather radar", "ADS-B In and Out"], squawks: [],
    docs, thread: [{ who: "Bidder 12", text: "Where would delivery take place?", ago: "5 hours ago" }],
    history: [{ who: "Bidder 12", usd: 5_900_000, ago: "5 hours ago" }],
  },
  {
    slug: "sample-2012-gulfstream-g450", year: 2012, make: "Gulfstream", model: "G450", category: "heavy",
    tail: "N•••GV", serial: "•••4", location: "Teterboro, NJ", base: "KTEB",
    totalTime: 5400, landings: 2700, engines: "Rolls-Royce Tay 611-8C", program: "Engines on Rolls-Royce CorporateCare", avionics: "PlaneView", seats: 14,
    reserve: true, highBidUsd: 8_400_000, bids: 17, watchers: 301, comments: 19, endsInHours: 122, seller: "Dealer",
    take: "Large cabin, PlaneView, engines on program.",
    highlights: ["Engines on CorporateCare", "Three zone cabin", "Forward galley"],
    equipment: ["Enhanced vision", "Heads up display", "Ka band Wi-Fi"], squawks: ["Cabin entertainment monitor replaced"],
    docs, thread: [],
    history: [{ who: "Bidder 30", usd: 8_400_000, ago: "2 hours ago" }],
  },
  {
    slug: "sample-2023-challenger-3500", year: 2023, make: "Bombardier", model: "Challenger 3500", category: "super-midsize",
    tail: "N•••CL", serial: "•••1", location: "Teterboro, NJ", base: "KTEB",
    totalTime: 410, landings: 260, engines: "Honeywell HTF7350", program: "Engines on Honeywell MSP", avionics: "Collins Pro Line 21 Advanced", seats: 10,
    reserve: true, highBidUsd: 24_500_000, bids: 6, watchers: 520, comments: 9, endsInHours: 150, seller: "Private party",
    photo: "/images/bombardier-challenger-3500-water.webp",
    take: "Nearly new with the Nuage seat and ka band connectivity.",
    highlights: ["Under 500 hours", "Nuage seats", "Ka band Wi-Fi"],
    equipment: ["Autothrottle", "Synthetic vision", "Heads up display"], squawks: [],
    docs, thread: [],
    history: [{ who: "Bidder 9", usd: 24_500_000, ago: "1 day ago" }],
  },
];

export const CLOSED_SAMPLE: ClosedLot[] = [
  { year: 2015, make: "Cessna", model: "Citation CJ4", category: "light", result: "sold", usd: 6_100_000, bids: 21, closed: "Nov 2026", sample: true },
  { year: 2011, make: "Bombardier", model: "Challenger 605", category: "heavy", result: "reserve-not-met", usd: 6_800_000, bids: 15, closed: "Nov 2026", sample: true },
];

export const lotTitle = (l: { year: number; make: string; model: string }) => `${l.year} ${l.make} ${l.model}`;
export const getLot = (slug: string) => LOTS.find((l) => l.slug === slug) ?? null;
export const bidIncrement = (usd: number) => (usd < 1_000_000 ? 10_000 : usd < 10_000_000 ? 50_000 : 100_000);
