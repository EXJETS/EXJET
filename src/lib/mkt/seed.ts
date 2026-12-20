// Staging seed for the marketplace. Airports use public reference codes and
// approximate coordinates, marked unverified. Every company, FBO, aircraft,
// person, contact and price below is FICTIONAL and marked so in the data and
// the interface. Contacts use the reserved example.test domain and 555-01xx
// numbers. Registrations start with N0, which the FAA never issues.
import { classifyModel, evaluate, DEFAULT_RULE } from "./eligibility";
import type { Db } from "../db";
import { hashPassword } from "../security";
import { marketplaceEnabled } from "./core";
import { CONTRACT_V1 } from "./contract-text";

import { randomBytes } from "node:crypto";

// Demo accounts take their password from MKT_DEMO_PASSWORD. Without it they get a
// random one per process, so no committed password can sign in to a staging admin.
export const DEMO_PASSWORD = process.env.MKT_DEMO_PASSWORD || randomBytes(18).toString("base64url");

export function marketplaceSeedAllowed() {
  return process.env.VERCEL_ENV !== "production" && process.env.MKT_SEED !== "off" && marketplaceEnabled();
}

type Ap = [icao: string, iata: string | null, name: string, city: string, region: string | null, country: string, lat: number, lon: number, tz: string, aliases: string[]];
export const AIRPORTS: Ap[] = [
  ["KSNA", "SNA", "John Wayne Airport (Orange County)", "Santa Ana", "CA", "US", 33.6757, -117.8682, "America/Los_Angeles", ["Orange County", "John Wayne", "Newport Beach", "Irvine"]],
  ["KFUL", "FUL", "Fullerton Municipal", "Fullerton", "CA", "US", 33.872, -117.9798, "America/Los_Angeles", ["Fullerton"]],
  ["KLGB", "LGB", "Long Beach Airport", "Long Beach", "CA", "US", 33.8177, -118.1516, "America/Los_Angeles", ["Long Beach"]],
  ["KVNY", "VNY", "Van Nuys", "Los Angeles", "CA", "US", 34.2098, -118.4899, "America/Los_Angeles", ["Los Angeles", "LA", "San Fernando Valley"]],
  ["KLAX", "LAX", "Los Angeles International", "Los Angeles", "CA", "US", 33.9416, -118.4085, "America/Los_Angeles", ["Los Angeles", "LA"]],
  ["KSJC", "SJC", "Norman Y. Mineta San José International", "San José", "CA", "US", 37.3626, -121.9291, "America/Los_Angeles", ["San Jose", "Silicon Valley"]],
  ["MROC", "SJO", "Juan Santamaría International", "San José (Alajuela)", null, "CR", 9.9939, -84.2088, "America/Costa_Rica", ["San Jose", "Costa Rica"]],
  ["KSFO", "SFO", "San Francisco International", "San Francisco", "CA", "US", 37.6213, -122.379, "America/Los_Angeles", ["San Francisco", "Bay Area"]],
  ["KOAK", "OAK", "Oakland International", "Oakland", "CA", "US", 37.7126, -122.2197, "America/Los_Angeles", ["Oakland", "Bay Area"]],
  ["KTEB", "TEB", "Teterboro", "Teterboro", "NJ", "US", 40.8501, -74.0608, "America/New_York", ["New York", "Manhattan", "NYC"]],
  ["KHPN", "HPN", "Westchester County", "White Plains", "NY", "US", 41.067, -73.7076, "America/New_York", ["Westchester", "New York"]],
  ["KJFK", "JFK", "John F. Kennedy International", "New York", "NY", "US", 40.6413, -73.7781, "America/New_York", ["New York", "NYC"]],
  ["KDAL", "DAL", "Dallas Love Field", "Dallas", "TX", "US", 32.8471, -96.8518, "America/Chicago", ["Dallas", "Love Field"]],
  ["KADS", "ADS", "Addison", "Addison", "TX", "US", 32.9686, -96.8364, "America/Chicago", ["Dallas", "Addison"]],
  ["KDFW", "DFW", "Dallas Fort Worth International", "Dallas Fort Worth", "TX", "US", 32.8998, -97.0403, "America/Chicago", ["Dallas", "Fort Worth", "DFW"]],
  ["KFTW", "FTW", "Fort Worth Meacham", "Fort Worth", "TX", "US", 32.8198, -97.3624, "America/Chicago", ["Fort Worth", "Meacham"]],
  ["KHOU", "HOU", "William P. Hobby", "Houston", "TX", "US", 29.6454, -95.2789, "America/Chicago", ["Houston"]],
  ["KAUS", "AUS", "Austin Bergstrom International", "Austin", "TX", "US", 30.1975, -97.6664, "America/Chicago", ["Austin"]],
  ["KASE", "ASE", "Aspen Pitkin County", "Aspen", "CO", "US", 39.2232, -106.869, "America/Denver", ["Aspen"]],
  ["KEGE", "EGE", "Eagle County Regional", "Eagle", "CO", "US", 39.6426, -106.9177, "America/Denver", ["Vail", "Beaver Creek"]],
  ["KAPA", "APA", "Centennial", "Denver", "CO", "US", 39.5701, -104.8493, "America/Denver", ["Denver"]],
  ["KLAS", "LAS", "Harry Reid International", "Las Vegas", "NV", "US", 36.084, -115.1537, "America/Los_Angeles", ["Las Vegas", "Vegas"]],
  ["KSDL", "SCF", "Scottsdale", "Scottsdale", "AZ", "US", 33.6229, -111.9105, "America/Phoenix", ["Scottsdale", "Phoenix"]],
  ["KOPF", "OPF", "Miami Opa-locka Executive", "Miami", "FL", "US", 25.907, -80.2784, "America/New_York", ["Miami"]],
  ["KMIA", "MIA", "Miami International", "Miami", "FL", "US", 25.7959, -80.287, "America/New_York", ["Miami"]],
  ["KPBI", "PBI", "Palm Beach International", "West Palm Beach", "FL", "US", 26.6832, -80.0956, "America/New_York", ["Palm Beach"]],
  ["KFLL", "FLL", "Fort Lauderdale-Hollywood International", "Fort Lauderdale", "FL", "US", 26.0742, -80.1506, "America/New_York", ["Fort Lauderdale"]],
  ["KAPF", "APF", "Naples Airport", "Naples", "FL", "US", 26.1526, -81.7756, "America/New_York", ["Naples"]],
  ["KBOS", "BOS", "Boston Logan International", "Boston", "MA", "US", 42.3656, -71.0096, "America/New_York", ["Boston"]],
  ["KBED", "BED", "Hanscom Field", "Bedford", "MA", "US", 42.47, -71.289, "America/New_York", ["Boston", "Bedford"]],
  ["KIAD", "IAD", "Washington Dulles International", "Washington", "VA", "US", 38.9531, -77.4565, "America/New_York", ["Washington", "Washington DC", "DC"]],
  ["KMDW", "MDW", "Chicago Midway", "Chicago", "IL", "US", 41.7868, -87.7522, "America/Chicago", ["Chicago"]],
  ["KPWK", "PWK", "Chicago Executive", "Wheeling", "IL", "US", 42.1142, -87.9015, "America/Chicago", ["Chicago"]],
  ["KATL", "ATL", "Hartsfield-Jackson Atlanta International", "Atlanta", "GA", "US", 33.6407, -84.4277, "America/New_York", ["Atlanta"]],
  ["KPDK", "PDK", "DeKalb-Peachtree", "Atlanta", "GA", "US", 33.8756, -84.302, "America/New_York", ["Atlanta", "Peachtree"]],
  ["KSEA", "SEA", "Seattle-Tacoma International", "Seattle", "WA", "US", 47.4502, -122.3088, "America/Los_Angeles", ["Seattle"]],
  ["KBFI", "BFI", "King County International (Boeing Field)", "Seattle", "WA", "US", 47.53, -122.302, "America/Los_Angeles", ["Seattle", "Boeing Field"]],
  ["EGGW", "LTN", "London Luton", "Luton", null, "GB", 51.8747, -0.3683, "Europe/London", ["London", "Luton"]],
  ["EGLF", "FAB", "Farnborough", "Farnborough", null, "GB", 51.2758, -0.7763, "Europe/London", ["London", "Farnborough"]],
  ["EGKB", "BQH", "London Biggin Hill", "London", null, "GB", 51.3308, 0.0325, "Europe/London", ["London", "Biggin Hill"]],
  ["EGLL", "LHR", "London Heathrow", "London", null, "GB", 51.47, -0.4543, "Europe/London", ["London", "Heathrow"]],
  ["LFPB", "LBG", "Paris Le Bourget", "Paris", null, "FR", 48.9694, 2.4414, "Europe/Paris", ["Paris", "Le Bourget"]],
  ["LFMN", "NCE", "Nice Côte d'Azur", "Nice", null, "FR", 43.6584, 7.2159, "Europe/Paris", ["Nice", "Monaco", "Cannes", "Côte d'Azur", "French Riviera"]],
  ["LFMD", "CEQ", "Cannes Mandelieu", "Cannes", null, "FR", 43.542, 6.9535, "Europe/Paris", ["Cannes"]],
  ["LSGG", "GVA", "Geneva", "Geneva", null, "CH", 46.2381, 6.109, "Europe/Zurich", ["Geneva", "Genève"]],
  ["LSZH", "ZRH", "Zurich", "Zurich", null, "CH", 47.4582, 8.5555, "Europe/Zurich", ["Zurich", "Zürich"]],
  ["OMDW", "DWC", "Al Maktoum International", "Dubai", null, "AE", 24.8963, 55.1614, "Asia/Dubai", ["Dubai", "Dubai World Central"]],
  ["OMDB", "DXB", "Dubai International", "Dubai", null, "AE", 25.2532, 55.3657, "Asia/Dubai", ["Dubai"]],
  ["MMSD", "SJD", "Los Cabos International", "San José del Cabo", null, "MX", 23.1518, -109.721, "America/Mazatlan", ["Cabo", "Los Cabos", "Cabo San Lucas"]],
  ["MMUN", "CUN", "Cancún International", "Cancún", null, "MX", 21.0365, -86.8771, "America/Cancun", ["Cancun", "Tulum", "Riviera Maya"]],
  ["TNCM", "SXM", "Princess Juliana International", "Sint Maarten", null, "SX", 18.041, -63.1089, "America/Lower_Princes", ["St Maarten", "St Barts"]],
  ["MYNN", "NAS", "Lynden Pindling International", "Nassau", null, "BS", 25.039, -77.4662, "America/Nassau", ["Nassau", "Bahamas"]],
  ["CYYZ", "YYZ", "Toronto Pearson International", "Toronto", "ON", "CA", 43.6777, -79.6248, "America/Toronto", ["Toronto"]],
  ["CYTZ", "YTZ", "Billy Bishop Toronto City", "Toronto", "ON", "CA", 43.6275, -79.3962, "America/Toronto", ["Toronto"]],
];

const RESTRICTIONS: Record<string, { kind: string; note: string; verified: boolean }[]> = {
  KSNA: [{ kind: "Noise and curfew", note: "Airport access and noise rules apply to departures and arrivals", verified: false }],
  KASE: [{ kind: "Mountain airport", note: "Aircraft size, performance and operating hours limits apply", verified: false }],
  KTEB: [{ kind: "Aircraft weight", note: "Maximum aircraft weight rule applies", verified: false }],
  EGLL: [{ kind: "Slots", note: "Slot coordinated airport", verified: false }],
  LFMD: [{ kind: "Aircraft size", note: "Wingspan and weight limits apply", verified: false }],
  LSGG: [{ kind: "Slots", note: "Slot and parking coordination may apply", verified: false }],
};
const RUNWAYS: Record<string, { ident: string; length_ft: number; verified: boolean }[]> = {
  KSNA: [{ ident: "02L/20R", length_ft: 5700, verified: false }],
  KASE: [{ ident: "15/33", length_ft: 8000, verified: false }],
  KTEB: [{ ident: "06/24", length_ft: 7000, verified: false }],
};

const FBOS: [airport: string, name: string, services: string[], pickup: string][] = [
  ["KSNA", "Harbor Crest Jet Center", ["Customs by appointment", "Lounge", "Crew rest", "Hangar"], "Cars may wait at the Harbor Crest gate on the north ramp road. Security escorts drivers planeside."],
  ["KSNA", "Pacific Light Aviation Terminal", ["Lounge", "Catering", "Rental cars"], "Use the Pacific Light curbside on the east side; drivers check in at the front desk."],
  ["KTEB", "Meadowlands Private Terminal", ["Lounge", "Conference room", "Hangar"], "Drivers check in at the Meadowlands front desk; vehicles may go planeside with escort."],
  ["KTEB", "Hackensack Flight Center", ["Lounge", "Catering"], "Curbside pickup at the Hackensack Flight Center entrance."],
  ["KDAL", "Lemmon Avenue Jet Center", ["Lounge", "Hangar", "Catering"], "Enter from the Lemmon Avenue gate; vehicles wait in the marked chauffeur lane."],
  ["KVNY", "Valley Ramp Aviation", ["Lounge", "Customs by appointment"], "Valley Ramp gate 3; driver names must be sent 2 hours ahead."],
  ["EGGW", "Chiltern Executive Handling", ["Lounge", "Customs and immigration", "Catering"], "Drivers meet passengers in the Chiltern arrivals lounge."],
  ["LFMN", "Riviera Terminal Aviation Services", ["Lounge", "Customs and immigration", "Catering"], "Drivers wait in the terminal forecourt; handler staff escort passengers."],
  ["LFMN", "Baie des Anges Handling", ["Lounge", "Customs and immigration"], "Pickup at the Baie des Anges side entrance."],
  ["KASE", "Roaring Fork Jet Center", ["Lounge", "De-icing coordination", "Hangar"], "Vehicles wait in the Roaring Fork lot; ramp access by escort."],
  ["KLAS", "Desert Ramp Jet Center", ["Lounge", "Catering"], "Curbside pickup at the Desert Ramp entrance."],
  ["MMSD", "Cabo Private Terminal Services", ["Customs and immigration", "Lounge"], "Drivers wait outside the private terminal arrivals door."],
];

type Org = { key: string; kind: "operator" | "broker" | "chauffeur" | "hotel" | "experience"; legal: string; trade: string; country: string; region?: string; status: "verified" | "pending_verification"; approved: boolean; cert?: { authority: string; number: string; scope: string[] }; bases: string[]; areas: string[]; users: [string, string][] };
const ORGS: Org[] = [
  { key: "northstar", kind: "operator", legal: "Northstar Charter Air LLC (Fictional)", trade: "Northstar Charter Air", country: "US", region: "TX", status: "verified", approved: true, cert: { authority: "FAA Part 135", number: "FICT135N", scope: ["on_demand_passenger"] }, bases: ["KDAL", "KSNA"], areas: ["United States", "Mexico", "Caribbean"], users: [["northstar.owner@example.test", "owner"], ["northstar.agent@example.test", "agent"], ["northstar.dispatch@example.test", "dispatcher"]] },
  { key: "pacific", kind: "operator", legal: "Pacific Meridian Aviation Inc (Fictional)", trade: "Pacific Meridian", country: "US", region: "CA", status: "verified", approved: true, cert: { authority: "FAA Part 135", number: "FICT135P", scope: ["on_demand_passenger"] }, bases: ["KVNY", "KSNA"], areas: ["United States", "Canada", "Mexico"], users: [["pacific.owner@example.test", "owner"], ["pacific.agent@example.test", "agent"]] },
  { key: "lakeshore", kind: "operator", legal: "Lakeshore Jet Group LLC (Fictional)", trade: "Lakeshore Jet Group", country: "US", region: "IL", status: "pending_verification", approved: false, cert: { authority: "FAA Part 135", number: "FICT135L", scope: ["on_demand_passenger"] }, bases: ["KPWK"], areas: ["United States"], users: [["lakeshore.owner@example.test", "owner"]] },
  { key: "aurelia", kind: "operator", legal: "Aurelia Executive Aviation Ltd (Fictional)", trade: "Aurelia Executive", country: "GB", status: "verified", approved: true, cert: { authority: "UK CAA AOC", number: "GB-FICT-0007", scope: ["commercial_air_transport_passenger"] }, bases: ["EGGW"], areas: ["Europe", "Middle East"], users: [["aurelia.owner@example.test", "owner"]] },
  { key: "riviera", kind: "operator", legal: "Riviera Air Services SAS (Fictional)", trade: "Riviera Air", country: "FR", status: "verified", approved: true, cert: { authority: "EASA AOC (DGAC France)", number: "FR-FICT-0042", scope: ["commercial_air_transport_passenger"] }, bases: ["LFMN"], areas: ["Europe"], users: [["riviera.owner@example.test", "owner"]] },
  { key: "silver", kind: "broker", legal: "Silver Route Brokers LLC (Fictional)", trade: "Silver Route", country: "US", region: "FL", status: "verified", approved: true, bases: ["KOPF"], areas: ["United States"], users: [["silver.broker@example.test", "owner"]] },
  { key: "coastline", kind: "chauffeur", legal: "Coastline Chauffeured Cars LLC (Fictional)", trade: "Coastline Chauffeured", country: "US", region: "CA", status: "verified", approved: true, bases: ["KSNA", "KVNY"], areas: ["Orange County", "Los Angeles"], users: [["coastline.dispatch@example.test", "owner"]] },
  { key: "hudson", kind: "chauffeur", legal: "Hudson Black Car Group LLC (Fictional)", trade: "Hudson Black Car", country: "US", region: "NJ", status: "verified", approved: true, bases: ["KTEB", "KHPN"], areas: ["New York"], users: [["hudson.dispatch@example.test", "owner"]] },
  { key: "metroplex", kind: "chauffeur", legal: "Metroplex Executive Transport LLC (Fictional)", trade: "Metroplex Executive", country: "US", region: "TX", status: "verified", approved: true, bases: ["KDAL", "KADS"], areas: ["Dallas Fort Worth"], users: [["metroplex.dispatch@example.test", "owner"]] },
  { key: "solstice", kind: "hotel", legal: "Solstice Harbor Resort LLC (Fictional)", trade: "Solstice Harbor Resort", country: "US", region: "CA", status: "verified", approved: true, bases: [], areas: ["Orange County"], users: [["solstice.owner@example.test", "owner"]] },
  { key: "cotedor", kind: "hotel", legal: "Hôtel Côte d'Or Riviera SAS (Fictional)", trade: "Hôtel Côte d'Or", country: "FR", status: "verified", approved: true, bases: [], areas: ["Côte d'Azur"], users: [["cotedor.owner@example.test", "owner"]] },
  { key: "gridline", kind: "experience", legal: "Gridline Hospitality Ltd (Fictional)", trade: "Gridline Hospitality", country: "GB", status: "verified", approved: true, bases: [], areas: ["Monaco", "Europe"], users: [["gridline.owner@example.test", "owner"]] },
  { key: "grandstand", kind: "experience", legal: "Grandstand Private Events LLC (Fictional)", trade: "Grandstand Private Events", country: "US", region: "TX", status: "verified", approved: true, bases: [], areas: ["Dallas Fort Worth"], users: [["grandstand.owner@example.test", "owner"]] },
  { key: "azur", kind: "chauffeur", legal: "Azur Prestige Drivers SARL (Fictional)", trade: "Azur Prestige", country: "FR", status: "verified", approved: true, bases: ["LFMN"], areas: ["Côte d'Azur", "Monaco"], users: [["azur.dispatch@example.test", "owner"]] },
];

type Model = [manufacturer: string, model: string, category: string, seats: number, luggage: number, range: number, cruise: number, images: { url: string; kind: string; representative: boolean; alt: string }[]];
const MODELS: Model[] = [
  ["Embraer", "Phenom 300", "light", 7, 74, 1970, 450, [{ url: "/images/embraer-phenom-300-water.webp", kind: "exterior", representative: true, alt: "Phenom 300 exterior, representative image" }]],
  ["Cessna", "Citation XLS+", "midsize", 8, 90, 2100, 441, [{ url: "/images/cessna-citation-xls-mountains.webp", kind: "exterior", representative: true, alt: "Citation XLS+ exterior, representative image" }]],
  ["Cessna", "Citation X", "super-midsize", 8, 82, 3070, 527, []],
  ["Bombardier", "Challenger 350", "super-midsize", 9, 106, 3200, 470, []],
  ["Bombardier", "Challenger 3500", "super-midsize", 10, 106, 3400, 470, [{ url: "/images/bombardier-challenger-3500-water.webp", kind: "exterior", representative: true, alt: "Challenger 3500 exterior, representative image" }]],
  ["Gulfstream", "G450", "heavy", 14, 169, 4350, 476, [{ url: "/images/gulfstream-g450-coast.webp", kind: "exterior", representative: true, alt: "Gulfstream G450 exterior, representative image" }]],
  ["Dassault", "Falcon 2000LX", "heavy", 10, 134, 4000, 470, []],
  ["Gulfstream", "G700", "ultra-long-range", 16, 195, 7750, 516, [{ url: "/images/gulfstream-g700-water.webp", kind: "exterior", representative: true, alt: "Gulfstream G700 exterior, representative image" }]],
  ["Learjet", "Learjet 35A", "light", 7, 40, 2000, 420, []],
  ["Bombardier", "Global 8000", "ultra-long-range", 16, 195, 8000, 516, [{ url: "/images/bombardier-global-8000-coast.webp", kind: "exterior", representative: true, alt: "Global 8000 exterior, representative image" }]],
];

// FAA style make/model/series code per seed model, used by the age rule.
const MODEL_CODES: Record<string, string> = {
  "Phenom 300": "EMB-505", "Citation XLS+": "CE-560-560XLS+", "Citation X": "CE-750", "Challenger 350": "BD-100-1A10", "Challenger 3500": "BD-100-1A10",
  G450: "G-IV-X", "Falcon 2000LX": "DASSAULT-FALCON-2000LX", G700: "GVIII-G700", "Global 8000": "BD-700-2A12", "Learjet 35A": "LR-35-A",
};

// [org key, model, serial, registration, year, seats, amenities]
const UNITS: [string, string, string, string, number, number, string[]][] = [
  ["northstar", "Challenger 350", "FICT-20101", "N0XJ01", 2018, 9, ["Wi-Fi", "Stand up cabin", "Full galley"]],
  ["northstar", "Citation X", "FICT-75012", "N0XJ02", 2014, 8, ["Wi-Fi", "Enclosed lavatory"]],
  ["northstar", "G450", "FICT-4250", "N0XJ03", 2012, 14, ["Wi-Fi", "Flat bed seats", "Flight attendant"]],
  ["pacific", "Challenger 3500", "FICT-20900", "N0PM01", 2023, 10, ["Starlink", "Stand up cabin", "Full galley"]],
  ["pacific", "G700", "FICT-80010", "N0PM02", 2024, 16, ["Starlink", "Flat bed seats", "Flight attendant", "Shower"]],
  ["pacific", "Phenom 300", "FICT-50500", "N0PM03", 2020, 7, ["Wi-Fi"]],
  ["lakeshore", "Citation XLS+", "FICT-56001", "N0LK01", 2016, 8, ["Wi-Fi"]],
  ["aurelia", "Global 8000", "FICT-90001", "G-FICT", 2025, 16, ["Starlink", "Flat bed seats", "Flight attendant"]],
  ["aurelia", "Falcon 2000LX", "FICT-27001", "G-FICU", 2015, 10, ["Wi-Fi", "Full galley"]],
  ["riviera", "Citation XLS+", "FICT-56222", "F-FICT", 2017, 8, ["Wi-Fi"]],
  // Built before 2000 and not an exception family: stays in the database, never offered.
  ["northstar", "Learjet 35A", "FICT-35999", "N0XJ04", 1985, 7, ["Enclosed lavatory"]],
];

// [org key, class, name, pax, bags, currency, transfer, hourly, min hours]
const VEHICLES: [string, "sedan" | "suv" | "van" | "sprinter", string, number, number, string, number, number, number][] = [
  ["coastline", "sedan", "Executive sedan", 3, 3, "USD", 18500, 12500, 3],
  ["coastline", "suv", "Premium SUV", 6, 6, "USD", 24500, 16500, 3],
  ["coastline", "sprinter", "Executive Sprinter", 12, 12, "USD", 42000, 25000, 4],
  ["hudson", "sedan", "Executive sedan", 3, 3, "USD", 21000, 13500, 3],
  ["hudson", "suv", "Premium SUV", 6, 6, "USD", 27500, 17500, 3],
  ["metroplex", "sedan", "Executive sedan", 3, 3, "USD", 16000, 12000, 3],
  ["metroplex", "suv", "Premium SUV", 6, 6, "USD", 22000, 15500, 3],
  ["azur", "sedan", "Berline exécutive", 3, 3, "EUR", 16000, 11000, 3],
  ["azur", "van", "Van VIP", 7, 7, "EUR", 26000, 15000, 3],
];

export const DEMO_USERS: { email: string; role: "client" | "admin" | "ops" | "finance" | "supplier"; first: string; last: string; label: string; approval?: "pending" | "declined" }[] = [
  { email: "traveler@example.test", role: "client", first: "Avery", last: "Demo", label: "Traveler (verified email and phone)" },
  { email: "traveler2@example.test", role: "client", first: "Jordan", last: "Demo", label: "Second traveler (access control checks)" },
  { email: "newtraveler@example.test", role: "client", first: "Riley", last: "Unverified", label: "Traveler with unverified phone, awaiting approval", approval: "pending" },
  { email: "applicant@example.test", role: "client", first: "Quinn", last: "Applicant", label: "Traveler awaiting EXJET approval", approval: "pending" },
  { email: "ops@example.test", role: "ops", first: "Morgan", last: "Ops", label: "EXJET operations" },
  { email: "verifier@example.test", role: "ops", first: "Casey", last: "Verifier", label: "EXJET operations (second reviewer)" },
  { email: "finance@example.test", role: "finance", first: "Taylor", last: "Finance", label: "EXJET finance" },
  { email: "admin@example.test", role: "admin", first: "Sam", last: "Admin", label: "EXJET admin" },
];

const RATES: [string, string, number][] = [
  ["EUR", "USD", 1_084_000], ["USD", "EUR", 922_500], ["GBP", "USD", 1_268_000], ["USD", "GBP", 788_600],
  ["CHF", "USD", 1_131_000], ["USD", "CHF", 884_200], ["EUR", "GBP", 855_000], ["GBP", "EUR", 1_169_600],
];

export async function seedMarketplace(db: Db): Promise<boolean> {
  if (db.transaction) return db.transaction((inner) => seedBody(inner));
  return seedBody(db);
}

async function seedBody(db: Db) {
  // The flag row is claimed first inside the transaction, so two cold starts
  // against one database never seed twice.
  const claimed = await db.query("insert into app_meta (key, value) values ('mkt_seeded_v1', now()::text) on conflict (key) do nothing returning key");
  if (!claimed.length) return false;
  const one = async <T>(sql: string, p: unknown[] = []) => (await db.query<T>(sql, p))[0];

  const apId: Record<string, string> = {};
  for (const [icao, iata, name, city, region, country, lat, lon, tz, aliases] of AIRPORTS) {
    const r = await one<{ id: string }>(
      `insert into mkt_airports (icao, iata, name, city, region, country, lat, lon, tz, aliases, runways, restrictions, source, verification_status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,'staging_seed','unverified')
       on conflict (icao) do update set name = excluded.name returning id`,
      [icao, iata, name, city, region, country, lat, lon, tz, JSON.stringify(aliases), JSON.stringify(RUNWAYS[icao] ?? []), JSON.stringify(RESTRICTIONS[icao] ?? [])],
    );
    apId[icao] = r.id;
  }
  const fboId: Record<string, string> = {};
  for (const [ap, name, services, pickup] of FBOS) {
    const r = await one<{ id: string }>(
      `insert into fbos (airport_id, name, address, hours, phone, email, services, pickup_instructions, fictional, source)
       values ($1,$2,$3,'24 hours',$4,$5,$6,$7,true,'staging_seed') returning id`,
      [apId[ap], name, `Fictional address, ${ap} north ramp`, "+1 555 0100", `desk@${name.toLowerCase().replace(/[^a-z]+/g, "")}.example.test`, JSON.stringify(services), pickup],
    );
    fboId[`${ap}:${name}`] = r.id;
  }

  const pw = await hashPassword(DEMO_PASSWORD);
  const userId: Record<string, string> = {};
  const mkUser = async (email: string, role: string, first: string, last: string, phoneVerified = true, approval = "approved") => {
    const r = await one<{ id: string }>(
      `insert into users (email, password_hash, role, first_name, last_name, phone, date_of_birth, email_verified_at, phone_verified_at, terms_version, terms_accepted_at, sms_consent_at, approval_status, approved_at)
       values ($1,$2,$3,$4,$5,'+15555550100','1980-01-01',now(),$6,'staging',now(),now(),$7,case when $7 = 'approved' then now() end)
       on conflict (email) do update set role = excluded.role returning id`,
      [email, pw, role, first, last, phoneVerified ? new Date().toISOString() : null, approval],
    );
    userId[email] = r.id;
    return r.id;
  };
  for (const u of DEMO_USERS) await mkUser(u.email, u.role, u.first, u.last, u.email !== "newtraveler@example.test", u.approval ?? "approved");

  const orgId: Record<string, string> = {};
  for (const o of ORGS) {
    const r = await one<{ id: string }>(
      `insert into organizations (kind, legal_name, trade_name, jurisdiction_country, jurisdiction_region, status, approved_for_rfq, approved_at, areas_served, fictional, source, verification_status, last_checked_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,true,'staging_seed',$10,now()) returning id`,
      [o.kind, o.legal, o.trade, o.country, o.region ?? null, o.status, o.approved, o.approved ? new Date().toISOString() : null, JSON.stringify(o.areas), o.status === "verified" ? "verified" : "unverified"],
    );
    orgId[o.key] = r.id;
    if (o.cert) {
      await db.query(
        `insert into operator_certificates (org_id, authority, country, certificate_number, scope, verification_status, verified_at, evidence_note, source, last_checked_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,'staging_seed',now())`,
        [r.id, o.cert.authority, o.country, o.cert.number, JSON.stringify(o.cert.scope), o.status === "verified" ? "verified" : "unverified", o.status === "verified" ? new Date().toISOString() : null, "Fictional staging certificate. Not a real authority record."],
      );
    }
    for (const b of o.bases) await db.query("insert into org_bases (org_id, airport_id) values ($1,$2) on conflict do nothing", [r.id, apId[b]]);
    const domain = o.key + ".example.test";
    const verified = o.status === "verified";
    await db.query(
      "insert into org_contacts (org_id, purpose, name, email, phone, is_quote_desk, verification_status, verified_at, source) values ($1,$2,$3,$4,'+1 555 0101',$5,$6,$7,'staging_seed')",
      [r.id, ["operator", "broker"].includes(o.kind) ? "charter_desk" : "fulfillment", ["operator", "broker"].includes(o.kind) ? "Charter desk" : "Reservations", `${["operator", "broker"].includes(o.kind) ? "quotes" : "reservations"}@${domain}`, ["operator", "broker"].includes(o.kind), verified ? "verified" : "unverified", verified ? new Date().toISOString() : null]);
    await db.query("insert into org_contacts (org_id, purpose, name, email, phone) values ($1,'finance','Accounts',$2,'+1 555 0102')", [r.id, `accounts@${domain}`]);
    for (const [email, role] of o.users) {
      const [first, lastRaw] = email.split("@")[0].split(".");
      const id = await mkUser(email, "supplier", first[0].toUpperCase() + first.slice(1), (lastRaw ?? "user")[0].toUpperCase() + (lastRaw ?? "user").slice(1));
      await db.query("insert into org_members (org_id, user_id, role) values ($1,$2,$3) on conflict do nothing", [r.id, id, role]);
    }
    if (o.approved) {
      const cur = o.country === "GB" ? "GBP" : o.country === "FR" ? "EUR" : "USD";
      await db.query(
        `insert into payout_accounts (org_id, version, currency, country, bank_name, account_last4, token, status, verification_method, verified_at, approved_at)
         values ($1,1,$2,$3,'Fictional Sandbox Bank','4242',$4,'verified','Staging seed: verified by call back to the finance contact on file',now(),now())`,
        [r.id, cur, o.country, `sbx_payout_${o.key}_v1`],
      );
    }
  }

  const modelId: Record<string, string> = {};
  for (const [mfr, model, cat, seats, lug, range, cruise, images] of MODELS) {
    const r = await one<{ id: string }>(
      `insert into aircraft_models (manufacturer, model, category, typical_seats, max_seats, luggage_cuft, range_nm, cruise_kts, images, source, verification_status)
       values ($1,$2,$3,$4,$4,$5,$6,$7,$8,'staging_seed','unverified') returning id`,
      [mfr, model, cat, seats, lug, range, cruise, JSON.stringify(images)],
    );
    modelId[model] = r.id;
  }
  for (const [model, code] of Object.entries(MODEL_CODES)) {
    const info = classifyModel(code);
    await db.query("update aircraft_models set family = $2, launch_year = $3, kind = $4 where id = $1", [modelId[model], info.family, info.launchYear, info.kind]);
    await db.query("insert into aircraft_model_codes (code, model_id, source) values ($1,$2,'staging_seed') on conflict do nothing", [`SEED:${model.toUpperCase()}`, modelId[model]]);
  }
  for (const [org, model, serial, reg, year, seats, amen] of UNITS) {
    const m = MODELS.find((x) => x[1] === model)!;
    const el = evaluate(classifyModel(MODEL_CODES[model]), year, DEFAULT_RULE);
    const r = await one<{ id: string }>(
      `insert into aircraft_units (model_id, serial_number, current_registration, year, seats, luggage_cuft, amenities, photos, operator_org_id, marketplace_status, fictional, source, verification_status, last_checked_at, source_model_code, eligibility_status, eligibility_basis, eligibility_reason, eligibility_checked_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,'staging_seed','verified',now(),$11,$12,$13,$14,now()) returning id`,
      [modelId[model], serial, reg, year, seats, m[4], JSON.stringify(amen), JSON.stringify(m[7]), orgId[org], org === "lakeshore" ? "pending" : "approved", MODEL_CODES[model], el.eligible ? "eligible" : "ineligible", el.basis, el.reason],
    );
    await db.query("insert into aircraft_registrations (aircraft_id, registration, country, valid_from) values ($1,$2,$3,'2020-01-01')", [r.id, reg, reg.startsWith("N") ? "US" : reg.startsWith("G") ? "GB" : "FR"]);
    await db.query("insert into aircraft_operator_history (aircraft_id, org_id, valid_from) values ($1,$2,'2020-01-01')", [r.id, orgId[org]]);
  }

  for (const [org, cls, name, pax, bags, cur, transfer, hourly, min] of VEHICLES) {
    await db.query(
      `insert into vehicle_classes (org_id, class, name, passengers, luggage, inclusions, currency, transfer_minor, hourly_minor, min_hours)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [orgId[org], cls, name, pax, bags, JSON.stringify(["Professional chauffeur", "60 minutes wait at FBO arrivals", "Water and Wi-Fi", "Flight monitoring"]), cur, transfer, hourly, min],
    );
  }
  const markets: [string, string, string, string[]][] = [
    ["coastline", "Orange County and Los Angeles", "US", ["KSNA", "KVNY", "KLGB", "KFUL", "KLAX"]],
    ["hudson", "New York", "US", ["KTEB", "KHPN", "KJFK"]],
    ["metroplex", "Dallas Fort Worth", "US", ["KDAL", "KADS", "KDFW", "KFTW"]],
    ["azur", "Côte d'Azur and Monaco", "FR", ["LFMN", "LFMD"]],
  ];
  for (const [org, market, country, aps] of markets) {
    const fbos = Object.entries(fboId).filter(([k]) => aps.includes(k.split(":")[0])).map(([, v]) => v);
    await db.query("insert into chauffeur_markets (org_id, market, country, airport_ids, fbo_ids) values ($1,$2,$3,$4,$5)",
      [orgId[org], market, country, JSON.stringify(aps.map((a) => apId[a])), JSON.stringify(fbos)]);
  }

  // Empty legs: available, one with an expired listing, one whose date window passed.
  const day = (n: number) => new Date(Date.now() + n * 86400_000).toISOString().slice(0, 10);
  const legs: [string, string, string, string, number, number, number, string, number, string][] = [
    ["northstar", "Challenger 350", "KDAL", "KSNA", 3, 5, 9, "USD", 1450000, "Departure time within the window is set by the operator. No changes to route."],
    ["pacific", "G700", "KVNY", "KTEB", 6, 8, 14, "USD", 3800000, "Subject to the aircraft's next scheduled trip. Pets on request."],
    ["aurelia", "Falcon 2000LX", "EGGW", "LFMN", 4, 6, 8, "EUR", 1250000, "One way only. Passenger names needed 24 hours before departure."],
    ["northstar", "Citation X", "KSNA", "KLAS", 1, 2, 7, "USD", 650000, "Listing expired; kept to test that expired inventory is hidden."],
    ["pacific", "Phenom 300", "KSNA", "KSJC", -5, -3, 6, "USD", 420000, "Date window has passed; kept to test that past inventory is hidden."],
  ];
  for (const [i, [org, model, from, to, ws, we, seats, cur, price, restrictions]] of legs.entries()) {
    const expires = i === 3 ? new Date(Date.now() - 3600_000).toISOString() : new Date(Date.now() + (ws + 0.5) * 86400_000).toISOString();
    await db.query(
      `insert into empty_legs (ref, org_id, aircraft_model_id, from_airport_id, to_airport_id, window_start, window_end, seats, currency, price_minor, restrictions, expires_at, fictional)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,true)`,
      [`EL-FICT${i + 1}`, orgId[org], modelId[model], apId[from], apId[to], day(ws), day(we), seats, cur, price, restrictions, expires],
    );
  }

  // Hotels and experiences. All partners are fictional; no partnership,
  // availability or ticket allocation is implied.
  const listingId: Record<string, string> = {};
  const LISTINGS: [string, string, string, string, string, string, string[], string, string[], number | null, string, number | null, string, string, string][] = [
    ["HSP-FICT1", "solstice", "hotel", "Solstice Harbor Resort", "Orange County", "US", ["KSNA"], "Fictional oceanfront resort 20 minutes from John Wayne Airport.", ["Ocean view king", "Two bedroom suite"], 6, "USD", 95000, "Fictional partner inventory feed (staging)", "confirmed_inventory", "Fictional listing for staging. Rates and rooms are examples."],
    ["HSP-FICT2", "cotedor", "villa", "Villa Côte d'Or", "Côte d'Azur", "FR", ["LFMN", "LFMD"], "Fictional five bedroom villa above Villefranche, with staff.", ["Whole villa"], 10, "EUR", 1800000, "On request from partner", "on_request", "Fictional listing. Minimum seven nights in summer."],
    ["HSP-FICT3", "gridline", "f1_hospitality", "Monaco race weekend terrace", "Monaco", "MC", ["LFMN"], "Fictional race weekend hospitality terrace overlooking the harbor.", ["Saturday and Sunday", "Sunday only"], 40, "GBP", 450000, "On request from partner", "on_request", "Fictional listing. No ticket allocation is held or implied. Availability is confirmed only by the partner."],
    ["HSP-FICT4", "grandstand", "sports", "Private suite, home game night", "Dallas Fort Worth", "US", ["KDAL", "KADS"], "Fictional private suite for a home game, catering included.", ["Suite for 12"], 12, "USD", 1500000, "On request from partner", "on_request", "Fictional listing. No ticket allocation is held or implied."],
  ];
  for (const [lref, org, kind, name, market, country, aps, desc, cats, cap, cur, from, src, avail, cond] of LISTINGS) {
    const r = await one<{ id: string }>(
      `insert into hospitality_listings (ref, org_id, kind, name, market, country, airport_codes, description, categories, capacity, currency, from_price_minor, inventory_source, inventory_expires_at, availability_status, conditions, fictional)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,true) returning id`,
      [lref, orgId[org], kind, name, market, country, JSON.stringify(aps), desc, JSON.stringify(cats), cap, cur, from, src, avail === "confirmed_inventory" ? new Date(Date.now() + 7 * 86400_000).toISOString() : null, avail, cond]);
    listingId[lref] = r.id;
  }
  const PERKS: [string, string, string | null, string, string, string, string, string, number, number, number][] = [
    ["PERK-HOTEL-UPGRADE", "solstice", "HSP-FICT1", "Room upgrade and late checkout", "One category upgrade at check-in when available, and checkout at 4 PM.", "hotel", "partner", "USD", 0, 0, 50],
    ["PERK-EVENT-ACCESS", "gridline", "HSP-FICT3", "Pit lane walk request", "A request for a guided pit lane walk during the race weekend, subject to partner confirmation.", "event", "shared", "GBP", 25000, 5000, 10],
    ["PERK-ARRIVAL-CAR", "coastline", null, "Arrival car in Orange County", "One airport transfer in an executive sedan on arrival at SNA.", "ground", "exjet", "USD", 18500, 2500, 20],
  ];
  for (const [code, org, l, title, desc, kind, funded, cur, cost, pts, qty] of PERKS)
    await db.query(
      `insert into perks (code, partner_org_id, listing_id, title, description, kind, funded_by, exjet_cost_currency, exjet_cost_minor, points_cost, members_only, quantity_total, conditions, fictional)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true,$11,'Fictional staging perk. Partner confirms each redemption.',true)`,
      [code, orgId[org], l ? listingId[l] : null, title, desc, kind, funded, cur, cost, pts, qty]);
  // The main demo traveler is an active member in staging (no payment taken).
  await db.query("insert into memberships (ref, user_id, plan_code, status, starts_on, ends_on) values ('MEM-DEMO01',$1,'individual_annual','active',current_date,(current_date + interval '12 months')::date)", [userId["traveler@example.test"]]);

  await db.query("insert into contract_templates (code, version, title, body) values ('charter_booking', 1, $1, $2) on conflict do nothing", [CONTRACT_V1.title, CONTRACT_V1.body]);
  await db.query("insert into contract_templates (code, version, title, body) values ('chauffeur_booking', 1, $1, $2) on conflict do nothing", ["EXJET chauffeur booking terms (staging draft)", CONTRACT_V1.chauffeur]);

  for (const [base, quote, ppm] of RATES)
    await db.query("insert into fx_rates (base, quote, rate_ppm, source, expires_at) values ($1,$2,$3,'sandbox_static',now() + interval '30 minutes')", [base, quote, ppm]);
  for (const [country, currency] of [["US", "USD"], ["GB", "GBP"], ["FR", "EUR"], ["CH", "CHF"], ["MX", "USD"]])
    for (const method of ["bank_transfer", "card", "payout"])
      await db.query("insert into payment_capabilities (country, currency, method, partner, status) values ($1,$2,$3,'sandbox','sandbox') on conflict do nothing", [country, currency, method]);
  return true;
}
