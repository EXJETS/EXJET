// Common business aviation airports for search suggestions and the route map.
// Free text ICAO codes are always accepted; this list only powers the
// autocomplete, the map pins and the flight time estimate. Coordinates are
// approximate (two decimals), which is enough for estimates and the map.
export type Airport = { code: string; name: string; city: string; lat: number; lon: number };

export const AIRPORTS: Airport[] = [
  { code: "KDAL", name: "Dallas Love Field", city: "Dallas, TX", lat: 32.85, lon: -96.85 },
  { code: "KADS", name: "Addison", city: "Dallas, TX", lat: 32.97, lon: -96.84 },
  { code: "KDFW", name: "Dallas Fort Worth Intl", city: "Dallas, TX", lat: 32.9, lon: -97.04 },
  { code: "KFTW", name: "Fort Worth Meacham", city: "Fort Worth, TX", lat: 32.82, lon: -97.36 },
  { code: "KAFW", name: "Fort Worth Alliance", city: "Fort Worth, TX", lat: 32.99, lon: -97.32 },
  { code: "KRBD", name: "Dallas Executive", city: "Dallas, TX", lat: 32.68, lon: -96.87 },
  { code: "KFWS", name: "Fort Worth Spinks", city: "Fort Worth, TX", lat: 32.57, lon: -97.31 },
  { code: "KGYI", name: "North Texas Regional", city: "Sherman, TX", lat: 33.71, lon: -96.67 },
  { code: "KGDJ", name: "Granbury Regional", city: "Granbury, TX", lat: 32.44, lon: -97.82 },
  { code: "KHOU", name: "William P. Hobby", city: "Houston, TX", lat: 29.65, lon: -95.28 },
  { code: "KIAH", name: "George Bush Intercontinental", city: "Houston, TX", lat: 29.98, lon: -95.34 },
  { code: "KAUS", name: "Austin Bergstrom", city: "Austin, TX", lat: 30.19, lon: -97.67 },
  { code: "KSAT", name: "San Antonio Intl", city: "San Antonio, TX", lat: 29.53, lon: -98.47 },
  { code: "KTEB", name: "Teterboro", city: "New York, NY", lat: 40.85, lon: -74.06 },
  { code: "KHPN", name: "Westchester County", city: "White Plains, NY", lat: 41.07, lon: -73.71 },
  { code: "KJFK", name: "John F. Kennedy Intl", city: "New York, NY", lat: 40.64, lon: -73.78 },
  { code: "KBOS", name: "Boston Logan", city: "Boston, MA", lat: 42.36, lon: -71.01 },
  { code: "KBED", name: "Hanscom Field", city: "Bedford, MA", lat: 42.47, lon: -71.29 },
  { code: "KIAD", name: "Washington Dulles", city: "Washington, DC", lat: 38.95, lon: -77.46 },
  { code: "KPBI", name: "Palm Beach Intl", city: "West Palm Beach, FL", lat: 26.68, lon: -80.1 },
  { code: "KOPF", name: "Miami Opa locka Executive", city: "Miami, FL", lat: 25.91, lon: -80.28 },
  { code: "KFLL", name: "Fort Lauderdale Hollywood", city: "Fort Lauderdale, FL", lat: 26.07, lon: -80.15 },
  { code: "KFXE", name: "Fort Lauderdale Executive", city: "Fort Lauderdale, FL", lat: 26.2, lon: -80.17 },
  { code: "KAPF", name: "Naples", city: "Naples, FL", lat: 26.15, lon: -81.78 },
  { code: "KMCO", name: "Orlando Intl", city: "Orlando, FL", lat: 28.43, lon: -81.31 },
  { code: "KATL", name: "Atlanta Hartsfield Jackson", city: "Atlanta, GA", lat: 33.64, lon: -84.43 },
  { code: "KPDK", name: "DeKalb Peachtree", city: "Atlanta, GA", lat: 33.88, lon: -84.3 },
  { code: "KBNA", name: "Nashville Intl", city: "Nashville, TN", lat: 36.12, lon: -86.68 },
  { code: "KMSY", name: "Louis Armstrong New Orleans", city: "New Orleans, LA", lat: 29.99, lon: -90.26 },
  { code: "KMDW", name: "Chicago Midway", city: "Chicago, IL", lat: 41.79, lon: -87.75 },
  { code: "KPWK", name: "Chicago Executive", city: "Chicago, IL", lat: 42.11, lon: -87.9 },
  { code: "KAPA", name: "Centennial", city: "Denver, CO", lat: 39.57, lon: -104.85 },
  { code: "KASE", name: "Aspen Pitkin County", city: "Aspen, CO", lat: 39.22, lon: -106.87 },
  { code: "KEGE", name: "Eagle County Regional", city: "Vail, CO", lat: 39.64, lon: -106.92 },
  { code: "KSDL", name: "Scottsdale", city: "Scottsdale, AZ", lat: 33.62, lon: -111.91 },
  { code: "KLAS", name: "Harry Reid Intl", city: "Las Vegas, NV", lat: 36.08, lon: -115.15 },
  { code: "KVNY", name: "Van Nuys", city: "Los Angeles, CA", lat: 34.21, lon: -118.49 },
  { code: "KSMO", name: "Santa Monica", city: "Los Angeles, CA", lat: 34.02, lon: -118.45 },
  { code: "KSNA", name: "John Wayne", city: "Orange County, CA", lat: 33.68, lon: -117.87 },
  { code: "KSJC", name: "San Jose Intl", city: "San Jose, CA", lat: 37.36, lon: -121.93 },
  { code: "KSFO", name: "San Francisco Intl", city: "San Francisco, CA", lat: 37.62, lon: -122.38 },
  { code: "KTRK", name: "Truckee Tahoe", city: "Lake Tahoe, CA", lat: 39.32, lon: -120.14 },
  { code: "KSEA", name: "Seattle Tacoma Intl", city: "Seattle, WA", lat: 47.45, lon: -122.31 },
  { code: "KBFI", name: "Boeing Field", city: "Seattle, WA", lat: 47.53, lon: -122.3 },
  { code: "KJAC", name: "Jackson Hole", city: "Jackson, WY", lat: 43.61, lon: -110.74 },
  { code: "KSUN", name: "Friedman Memorial", city: "Sun Valley, ID", lat: 43.5, lon: -114.3 },
  { code: "MMUN", name: "Cancun Intl", city: "Cancun, MX", lat: 21.04, lon: -86.88 },
  { code: "MMSD", name: "Los Cabos Intl", city: "Los Cabos, MX", lat: 23.15, lon: -109.72 },
  { code: "TNCM", name: "Princess Juliana", city: "St. Maarten", lat: 18.04, lon: -63.11 },
  { code: "MYNN", name: "Lynden Pindling", city: "Nassau, BS", lat: 25.04, lon: -77.47 },
  { code: "EGGW", name: "London Luton", city: "London, UK", lat: 51.87, lon: -0.37 },
  { code: "LFPB", name: "Paris Le Bourget", city: "Paris, FR", lat: 48.97, lon: 2.44 },
  { code: "LFMN", name: "Nice Cote d'Azur", city: "Nice, FR", lat: 43.66, lon: 7.22 },
  // Airline and cargo hubs, for Group charter and Cargo charter.
  { code: "KMIA", name: "Miami Intl", city: "Miami, FL", lat: 25.79, lon: -80.29 },
  { code: "KORD", name: "Chicago O'Hare Intl", city: "Chicago, IL", lat: 41.98, lon: -87.9 },
  { code: "KLAX", name: "Los Angeles Intl", city: "Los Angeles, CA", lat: 33.94, lon: -118.41 },
  { code: "KONT", name: "Ontario Intl", city: "Ontario, CA", lat: 34.06, lon: -117.6 },
  { code: "KEWR", name: "Newark Liberty Intl", city: "Newark, NJ", lat: 40.69, lon: -74.17 },
  { code: "KMEM", name: "Memphis Intl", city: "Memphis, TN", lat: 35.04, lon: -89.98 },
  { code: "KSDF", name: "Louisville Muhammad Ali Intl", city: "Louisville, KY", lat: 38.17, lon: -85.74 },
  { code: "KCVG", name: "Cincinnati Northern Kentucky Intl", city: "Cincinnati, OH", lat: 39.05, lon: -84.66 },
  { code: "KDEN", name: "Denver Intl", city: "Denver, CO", lat: 39.86, lon: -104.67 },
  { code: "KPHX", name: "Phoenix Sky Harbor Intl", city: "Phoenix, AZ", lat: 33.43, lon: -112.01 },
  { code: "PANC", name: "Ted Stevens Anchorage Intl", city: "Anchorage, AK", lat: 61.17, lon: -150.0 },
  { code: "MMMX", name: "Mexico City Intl", city: "Mexico City, MX", lat: 19.44, lon: -99.07 },
  { code: "EGLL", name: "London Heathrow", city: "London, UK", lat: 51.47, lon: -0.45 },
  { code: "EHAM", name: "Amsterdam Schiphol", city: "Amsterdam, NL", lat: 52.31, lon: 4.76 },
  { code: "EDDF", name: "Frankfurt", city: "Frankfurt, DE", lat: 50.03, lon: 8.57 },
  { code: "OMDB", name: "Dubai Intl", city: "Dubai, AE", lat: 25.25, lon: 55.36 },
];

export function findAirport(code: string | null | undefined) {
  if (!code) return undefined;
  const c = code.toUpperCase();
  return AIRPORTS.find((a) => a.code === c || a.code.slice(1) === c);
}

export function searchAirports(query: string, limit = 6) {
  const s = query.trim().toLowerCase();
  if (!s) return AIRPORTS.slice(0, limit);
  const score = (a: Airport) => {
    const code = a.code.toLowerCase();
    if (code === s || code.slice(1) === s) return 0;
    if (code.startsWith(s)) return 1;
    if (a.city.toLowerCase().startsWith(s)) return 2;
    if (a.name.toLowerCase().startsWith(s)) return 3;
    if (`${a.name} ${a.city}`.toLowerCase().includes(s)) return 4;
    return 9;
  };
  return AIRPORTS.map((a) => [score(a), a] as const).filter(([n]) => n < 9).sort((x, y) => x[0] - y[0]).slice(0, limit).map(([, a]) => a);
}

// Time zone of each listed airport, from the state or country in its city
// line, with a few codes set by hand. Unlisted codes have no zone, so the
// search page shows "Arrival" without a clock rather than a wrong time.
const ZONE_BY_REGION: Record<string, string> = {
  TX: "America/Chicago", IL: "America/Chicago", TN: "America/Chicago", LA: "America/Chicago",
  FL: "America/New_York", NY: "America/New_York", MA: "America/New_York", GA: "America/New_York", DC: "America/New_York",
  CO: "America/Denver", WY: "America/Denver", ID: "America/Boise", AZ: "America/Phoenix",
  CA: "America/Los_Angeles", NV: "America/Los_Angeles", WA: "America/Los_Angeles",
  NJ: "America/New_York", KY: "America/New_York", OH: "America/New_York", AK: "America/Anchorage",
  NL: "Europe/Amsterdam", DE: "Europe/Berlin", AE: "Asia/Dubai",
  BS: "America/Nassau", "St. Maarten": "America/Lower_Princes", UK: "Europe/London", FR: "Europe/Paris",
};
const ZONE_BY_CODE: Record<string, string> = { MMUN: "America/Cancun", MMSD: "America/Mazatlan", MMMX: "America/Mexico_City" };

export function airportTz(code: string | null | undefined): string | undefined {
  const a = findAirport(code);
  if (!a) return undefined;
  if (ZONE_BY_CODE[a.code]) return ZONE_BY_CODE[a.code];
  const region = a.city.includes(", ") ? a.city.split(", ").pop()! : a.city;
  return ZONE_BY_REGION[region];
}

/** Offset of a zone from UTC, in minutes, at a given instant. */
function zoneOffset(tz: string, at: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(at).map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return Math.round((asUtc - at.getTime()) / 60000);
}

/**
 * Local arrival time ("13:05") at `to`, for a departure at local `time` on
 * `date` from `from`, after `hours` in the air. Returns undefined when either
 * zone is unknown. `dayShift` is +1 when it lands the next local day.
 */
export function localArrival(from: string, to: string, date: string | undefined, time: string, hours: number) {
  const fz = airportTz(from), tz = airportTz(to);
  if (!fz || !tz) return undefined;
  const [y, mo, d] = (date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : new Date().toISOString().slice(0, 10)).split("-").map(Number);
  const [h, m] = time.split(":").map(Number);
  const guess = new Date(Date.UTC(y, mo - 1, d, h, m));
  const depart = new Date(guess.getTime() - zoneOffset(fz, guess) * 60000);
  const land = new Date(depart.getTime() + Math.round(hours * 60) * 60000);
  const local = new Date(land.getTime() + zoneOffset(tz, land) * 60000);
  const hhmm = `${String(local.getUTCHours()).padStart(2, "0")}:${String(local.getUTCMinutes()).padStart(2, "0")}`;
  const dayShift = Math.round((Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - Date.UTC(y, mo - 1, d)) / 86400000);
  return { hhmm, dayShift };
}
