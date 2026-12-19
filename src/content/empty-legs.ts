import type { CategorySlug } from "@/lib/catalog";

// Sample empty legs for the public board on staging. Fictional operators,
// masked tails, no prices: every leg is marked Sample and priced on request
// until real operator releases feed this list.
export type SampleLeg = {
  ref: string; from: string; fromCity: string; to: string; toCity: string;
  /** Days from today for the first possible departure, and the window length. */
  inDays: number; windowDays: number;
  maker: string; type: string; category: CategorySlug; seats: number;
  operator: string; photo?: string;
};

export const SAMPLE_LEGS: SampleLeg[] = [
  { ref: "EL-1042", from: "KTEB", fromCity: "Teterboro", to: "KPBI", toCity: "West Palm Beach", inDays: 2, windowDays: 1, maker: "Gulfstream", type: "G700", category: "ultra-long-range", seats: 16, operator: "Sample Operator A", photo: "/images/gulfstream-g700-water.webp" },
  { ref: "EL-1043", from: "KDAL", fromCity: "Dallas Love", to: "KASE", toCity: "Aspen", inDays: 3, windowDays: 2, maker: "Bombardier", type: "Challenger 3500", category: "super-midsize", seats: 9, operator: "Sample Operator B", photo: "/images/bombardier-challenger-3500-water.webp" },
  { ref: "EL-1044", from: "KVNY", fromCity: "Van Nuys", to: "KLAS", toCity: "Las Vegas", inDays: 4, windowDays: 1, maker: "Embraer", type: "Phenom 300", category: "light", seats: 7, operator: "Sample Operator C" },
  { ref: "EL-1045", from: "KOPF", fromCity: "Miami Opa-locka", to: "MYNN", toCity: "Nassau", inDays: 5, windowDays: 2, maker: "Cessna", type: "Citation XLS", category: "midsize", seats: 8, operator: "Sample Operator A" },
  { ref: "EL-1046", from: "KHPN", fromCity: "White Plains", to: "EGGW", toCity: "London Luton", inDays: 7, windowDays: 3, maker: "Bombardier", type: "Global 8000", category: "ultra-long-range", seats: 17, operator: "Sample Operator B", photo: "/images/bombardier-global-8000-coast.webp" },
  { ref: "EL-1047", from: "KSDL", fromCity: "Scottsdale", to: "KSUN", toCity: "Sun Valley", inDays: 9, windowDays: 2, maker: "Cessna", type: "Citation X", category: "super-midsize", seats: 8, operator: "Sample Operator C" },
];

export function getSampleLeg(ref?: string | null) {
  return ref ? SAMPLE_LEGS.find((l) => l.ref === ref) : undefined;
}
