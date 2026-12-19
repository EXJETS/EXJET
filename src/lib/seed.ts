import type { Db } from "./db";

// PLACEHOLDER DATA. Every row below is marked sample = true and is shown in the
// interface with a "Sample" label. Replace it by importing the real aircraft,
// operator and listing data through Admin > Data import.

const OPERATORS = [
  { name: "Sample Operator A", base: "KDAL", tier: "Platinum", floating: false },
  { name: "Sample Operator B", base: "KTEB", tier: "Gold+", floating: false },
  { name: "Sample Operator C", base: "KVNY", tier: "Platinum", floating: true },
];

type SeedAircraft = {
  type: string; manufacturer: string; category: string; year: number; seats: number; range: number; cruise: number;
  base: string; city: string; amenities: string[]; photos: string[]; featured?: boolean; op: number;
};

const AIRCRAFT: SeedAircraft[] = [
  { type: "Phenom 300", manufacturer: "Embraer", category: "light", year: 2019, seats: 7, range: 1970, cruise: 450, base: "KADS", city: "Dallas, TX", amenities: ["Wi-Fi", "Enclosed lavatory"], photos: [], op: 0 },
  { type: "Citation CJ4", manufacturer: "Cessna", category: "light", year: 2017, seats: 7, range: 2160, cruise: 451, base: "KAPA", city: "Denver, CO", amenities: ["Wi-Fi"], photos: [], op: 2 },
  { type: "Citation XLS", manufacturer: "Cessna", category: "midsize", year: 2014, seats: 8, range: 1860, cruise: 441, base: "KDAL", city: "Dallas, TX", amenities: ["Wi-Fi", "Enclosed lavatory", "Stand up cabin"], photos: [], op: 0 },
  { type: "Praetor 500", manufacturer: "Embraer", category: "midsize", year: 2021, seats: 9, range: 3340, cruise: 466, base: "KTEB", city: "New York, NY", amenities: ["Wi-Fi", "Stand up cabin", "Full galley"], photos: [], op: 1 },
  { type: "Citation X", manufacturer: "Cessna", category: "super-midsize", year: 2012, seats: 8, range: 3070, cruise: 527, base: "KDAL", city: "Dallas, TX", amenities: ["Starlink", "Wi-Fi", "Stand up cabin", "Divan"], photos: [], featured: true, op: 0 },
  { type: "Challenger 3500", manufacturer: "Bombardier", category: "super-midsize", year: 2023, seats: 10, range: 3400, cruise: 470, base: "KTEB", city: "New York, NY", amenities: ["Wi-Fi", "Stand up cabin", "Full galley", "Baggage access in flight"], photos: ["/images/bombardier-challenger-3500-water.webp"], featured: true, op: 1 },
  { type: "Challenger 350", manufacturer: "Bombardier", category: "super-midsize", year: 2018, seats: 9, range: 3200, cruise: 470, base: "KADS", city: "Dallas, TX", amenities: ["Wi-Fi", "Stand up cabin", "Pet friendly"], photos: [], op: 0 },
  { type: "Gulfstream G450", manufacturer: "Gulfstream", category: "heavy", year: 2011, seats: 13, range: 4350, cruise: 476, base: "KVNY", city: "Los Angeles, CA", amenities: ["Wi-Fi", "Full galley", "Flat bed seats", "Flight attendant"], photos: [], op: 2 },
  { type: "Challenger 650", manufacturer: "Bombardier", category: "heavy", year: 2017, seats: 12, range: 4000, cruise: 459, base: "KPBI", city: "West Palm Beach, FL", amenities: ["Wi-Fi", "Full galley", "Divan"], photos: [], op: 1 },
  { type: "Gulfstream G700", manufacturer: "Gulfstream", category: "ultra-long-range", year: 2024, seats: 16, range: 7750, cruise: 516, base: "KVNY", city: "Los Angeles, CA", amenities: ["Starlink", "Full galley", "Flat bed seats", "Flight attendant", "Enclosed lavatory"], photos: ["/images/gulfstream-g700-water.webp"], featured: true, op: 2 },
  { type: "Global 8000", manufacturer: "Bombardier", category: "ultra-long-range", year: 2025, seats: 16, range: 8000, cruise: 516, base: "KTEB", city: "New York, NY", amenities: ["Wi-Fi", "Full galley", "Flat bed seats", "Flight attendant"], photos: ["/images/bombardier-global-8000-coast.webp"], featured: true, op: 1 },
  { type: "Gulfstream G550", manufacturer: "Gulfstream", category: "ultra-long-range", year: 2010, seats: 14, range: 6750, cruise: 488, base: "KDAL", city: "Dallas, TX", amenities: ["Wi-Fi", "Full galley", "Flat bed seats"], photos: [], op: 0 },
  { type: "Boeing Business Jet", manufacturer: "Boeing", category: "vip", year: 2008, seats: 30, range: 6000, cruise: 470, base: "KLAS", city: "Las Vegas, NV", amenities: ["Wi-Fi", "Full galley", "Flat bed seats", "Flight attendant", "Stand up cabin"], photos: [], op: 2 },
];

const SALES = [
  { type: "Citation X", category: "super-midsize", year: 2009, tt: 6200, landings: 4100, program: "Engines on Rolls-Royce CorporateCare", location: "Dallas, TX" },
  { type: "Gulfstream G450", category: "heavy", year: 2012, tt: 5400, landings: 2700, program: "Engines on Rolls-Royce CorporateCare", location: "Teterboro, NJ" },
  { type: "Challenger 350", category: "super-midsize", year: 2016, tt: 3100, landings: 2200, program: "Engines on Honeywell MSP", location: "Scottsdale, AZ" },
  { type: "Phenom 300", category: "light", year: 2018, tt: 2100, landings: 1900, program: "Engines on ESP Gold", location: "Fort Lauderdale, FL" },
];

function slugify(s: string) {
  return s.toLowerCase().replace(/\+/g, "-plus").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function seedIfEmpty(db: Db) {
  // Seed placeholder data once per database. Removing samples later (admin
  // import page) does not bring them back, because the flag stays set.
  const flag = await db.query<{ value: string }>("select value from app_meta where key = 'sample_seeded'");
  if (flag.length) {
    // Older seeds carried draft copy on sample rows; bring it in line. Sample rows only.
    await db.query("update aircraft set description = replace(replace(description, 'Sample listing for the wireframe.', 'Sample listing.'), 'Replace with the real tail, photos and cabin details.', 'The operator confirms the tail, photos and cabin details with your quote.') where sample and description like 'Sample listing for the wireframe.%'");
    await db.query("update sale_listings set description = replace(description, 'Sample listing for the wireframe.', 'Sample listing.') where sample and description like 'Sample listing for the wireframe.%'");
    return;
  }
  const [{ n }] = await db.query<{ n: number }>("select count(*)::int as n from aircraft");
  await db.query("insert into app_meta (key, value) values ('sample_seeded', now()::text) on conflict (key) do nothing");
  if (n > 0) return;
  const opIds: string[] = [];
  for (const o of OPERATORS) {
    const [row] = await db.query<{ id: string }>(
      "insert into operators (name, base_icao, safety_tier, floating_fleet, sample) values ($1,$2,$3,$4,true) returning id",
      [o.name, o.base, o.tier, o.floating],
    );
    opIds.push(row.id);
  }
  for (const [i, a] of AIRCRAFT.entries()) {
    await db.query(
      `insert into aircraft (slug, type, manufacturer, category, year, seats, range_nm, cruise_kts, base_icao, base_city, amenities, photos, description, operator_id, featured, sample)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,true)`,
      [
        `${slugify(a.type)}-${a.base.toLowerCase()}-${i + 1}`, a.type, a.manufacturer, a.category, a.year, a.seats,
        a.range, a.cruise, a.base, a.city, JSON.stringify(a.amenities), JSON.stringify(a.photos),
        `Sample listing. A ${a.year} ${a.manufacturer} ${a.type} based at ${a.base}, seating up to ${a.seats}. The operator confirms the tail, photos and cabin details with your quote.`,
        opIds[a.op], a.featured ?? false,
      ],
    );
  }
  for (const [i, s] of SALES.entries()) {
    await db.query(
      `insert into sale_listings (slug, type, category, year, total_time_hours, landings, engine_program, location, price_on_request, inspections, description, status, sample, seller_role)
       values ($1,$2,$3,$4,$5,$6,$7,$8,true,$9,$10,'live',true,'broker')`,
      [
        `${s.year}-${slugify(s.type)}-${i + 1}`, s.type, s.category, s.year, s.tt, s.landings, s.program, s.location,
        JSON.stringify([
          { name: "Annual inspection", status: "Complied" },
          { name: "Major inspection", status: "Due in 18 months" },
          { name: "Landing gear overhaul", status: "Not due" },
        ]),
        "Sample listing. Real listings require proof of ownership, a mandate or representative agreement, and maintenance records before they go live.",
      ],
    );
  }
}
