import { findAirport } from "@/lib/airports";
import { CATEGORIES, type CategorySlug } from "@/lib/catalog";
import { CLASS_SPECS, distanceNm as gcNm } from "@/lib/pricing";

export type RouteInfo = {
  slug: string;
  from: { code: string; city: string; airport: string };
  to: { code: string; city: string; airport: string };
  distanceNm: number; // approximate great circle, rounded to nearest 10
  typicalCategories: string[];
  flightTime: string; // typical for a super midsize jet
  blurb: string;
};

export const routes: RouteInfo[] = [
  {
    slug: "dallas-to-teterboro",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KTEB", city: "New York", airport: "Teterboro Airport" },
    distanceNm: 1190,
    typicalCategories: ["Midsize", "Super midsize", "Heavy"],
    flightTime: "about 2 h 50 min",
    blurb:
      "One of the busiest business aviation corridors in the country, linking the Dallas financial and corporate base with the New York metro area. Teterboro sits a short drive from Midtown Manhattan, and the eastbound leg often benefits from tailwinds. Midsize and super midsize jets fly it nonstop with room to spare.",
  },
  {
    slug: "dallas-to-van-nuys",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KVNY", city: "Los Angeles", airport: "Van Nuys Airport" },
    distanceNm: 1080,
    typicalCategories: ["Midsize", "Super midsize", "Heavy"],
    flightTime: "about 3 h 15 min",
    blurb:
      "A core transcontinental leg for entertainment, real estate and private equity travel. Van Nuys is one of the most active general aviation airports in the world and serves the San Fernando Valley, Beverly Hills and the Westside. Westbound headwinds can add time, so a super midsize cabin is a comfortable choice.",
  },
  {
    slug: "teterboro-to-palm-beach",
    from: { code: "KTEB", city: "New York", airport: "Teterboro Airport" },
    to: { code: "KPBI", city: "West Palm Beach", airport: "Palm Beach International Airport" },
    distanceNm: 900,
    typicalCategories: ["Light", "Midsize", "Super midsize", "Heavy"],
    flightTime: "about 2 h 25 min",
    blurb:
      "The classic winter season route between Manhattan and Palm Beach. Demand peaks from late fall through spring, particularly around holidays, so booking early improves aircraft choice. Light jets can make the trip, while larger cabins add comfort and baggage space for longer stays.",
  },
  {
    slug: "teterboro-to-van-nuys",
    from: { code: "KTEB", city: "New York", airport: "Teterboro Airport" },
    to: { code: "KVNY", city: "Los Angeles", airport: "Van Nuys Airport" },
    distanceNm: 2130,
    typicalCategories: ["Super midsize", "Heavy", "Ultra long range"],
    flightTime: "about 5 h 30 min",
    blurb:
      "The definitive coast to coast business aviation flight. Westbound winter jet streams make true nonstop capability important, which is why super midsize and heavy jets dominate this route. Eastbound legs are typically shorter thanks to prevailing tailwinds.",
  },
  {
    slug: "van-nuys-to-las-vegas",
    from: { code: "KVNY", city: "Los Angeles", airport: "Van Nuys Airport" },
    to: { code: "KLAS", city: "Las Vegas", airport: "Harry Reid International Airport" },
    distanceNm: 200,
    typicalCategories: ["Light", "Midsize", "Super midsize"],
    flightTime: "about 50 min",
    blurb:
      "A short hop that replaces a long desert drive with under an hour in the air. Popular for events, conventions and weekend travel, it suits light jets well. Fixed base operators at Las Vegas handle a high volume of private arrivals during major events, so plan ahead for those dates.",
  },
  {
    slug: "dallas-to-aspen",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KASE", city: "Aspen", airport: "Aspen Pitkin County Airport" },
    distanceNm: 620,
    typicalCategories: ["Light", "Midsize", "Super midsize"],
    flightTime: "about 1 h 55 min",
    blurb:
      "A favorite ski season and summer route for Texas travelers. Aspen is a high elevation mountain airport with terrain, weather and operating restrictions, so operators and crews must be qualified and aircraft performance matters. Winter flights may require de icing and flexible timing around weather.",
  },
  {
    slug: "houston-to-new-orleans",
    from: { code: "KHOU", city: "Houston", airport: "William P. Hobby Airport" },
    to: { code: "KMSY", city: "New Orleans", airport: "Louis Armstrong New Orleans International Airport" },
    distanceNm: 260,
    typicalCategories: ["Light", "Midsize"],
    flightTime: "about 55 min",
    blurb:
      "A short Gulf Coast connection used for energy sector business, legal work and weekend travel. Light jets and midsize jets handle it efficiently. Hobby offers quick access to downtown Houston and the southeast side of the metro area.",
  },
  {
    slug: "teterboro-to-miami-opa-locka",
    from: { code: "KTEB", city: "New York", airport: "Teterboro Airport" },
    to: { code: "KOPF", city: "Miami", airport: "Miami Opa Locka Executive Airport" },
    distanceNm: 950,
    typicalCategories: ["Midsize", "Super midsize", "Heavy"],
    flightTime: "about 2 h 30 min",
    blurb:
      "A high demand route connecting New York with South Florida's business aviation hub. Opa Locka Executive serves Miami without the congestion of the main commercial airport. Traffic is heaviest in winter and around major events such as art and boat shows.",
  },
  {
    slug: "dallas-to-scottsdale",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KSDL", city: "Scottsdale", airport: "Scottsdale Airport" },
    distanceNm: 760,
    typicalCategories: ["Light", "Midsize", "Super midsize"],
    flightTime: "about 2 h 15 min",
    blurb:
      "A popular route for golf, resort and business travel, especially from fall through spring. Scottsdale Airport is a dedicated general aviation field close to resorts and corporate offices. Expect heavy demand during major golf and car auction events in the first quarter.",
  },
  {
    slug: "chicago-to-palm-beach",
    from: { code: "KMDW", city: "Chicago", airport: "Chicago Midway International Airport" },
    to: { code: "KPBI", city: "West Palm Beach", airport: "Palm Beach International Airport" },
    distanceNm: 980,
    typicalCategories: ["Midsize", "Super midsize", "Heavy"],
    flightTime: "about 2 h 35 min",
    blurb:
      "A steady winter migration route from the Midwest to South Florida. Midway offers convenient access to the Loop and the south and west suburbs. In winter, plan for possible de icing on departure from Chicago.",
  },
  {
    slug: "addison-to-denver-centennial",
    from: { code: "KADS", city: "Dallas", airport: "Addison Airport" },
    to: { code: "KAPA", city: "Denver", airport: "Centennial Airport" },
    distanceNm: 550,
    typicalCategories: ["Light", "Midsize", "Super midsize"],
    flightTime: "about 1 h 45 min",
    blurb:
      "A practical corporate shuttle between north Dallas and the Denver Tech Center area. Centennial is one of the busiest general aviation airports in the country and a common gateway for onward mountain travel. Light jets cover the distance comfortably.",
  },
  {
    slug: "dallas-to-las-vegas",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KLAS", city: "Las Vegas", airport: "Harry Reid International Airport" },
    distanceNm: 930,
    typicalCategories: ["Midsize", "Super midsize", "Heavy"],
    flightTime: "about 2 h 45 min",
    blurb:
      "A frequent route for conventions, sporting events and entertainment. Westbound flights face prevailing headwinds, so a midsize jet or larger keeps the trip nonstop with full passengers and bags. During major events, parking at Las Vegas can be limited and should be confirmed early.",
  },
];

// Routes added Dec 21 2026 for search (free keyword research: competitor route
// pages and "private jet [city] to [city]" phrasing). Distance, typical time and
// the classes that fit are computed from the airport list, so they stay
// consistent with the booking estimates.
const CITY: Record<string, string> = { KHPN: "Westchester", KBED: "Boston", KSJC: "San Jose", KTRK: "Lake Tahoe", MMSD: "Cabo San Lucas", KOPF: "Miami", KPDK: "Atlanta", KMDW: "Chicago", KAPA: "Denver", KVNY: "Los Angeles", KTEB: "New York", KEGE: "Vail", KSUN: "Sun Valley", KSNA: "Orange County", KFTW: "Fort Worth" };
const AIRPORT: Record<string, string> = { KDAL: "Dallas Love Field", KTEB: "Teterboro Airport", KVNY: "Van Nuys Airport", KASE: "Aspen Pitkin County Airport", KOPF: "Miami Opa locka Executive Airport", MMSD: "Los Cabos International Airport", MMUN: "Cancun International Airport", EGGW: "London Luton Airport", LFPB: "Paris Le Bourget Airport" };

function end(code: string) {
  const a = findAirport(code);
  if (!a) throw new Error(`Unknown airport ${code}`);
  return { code, city: CITY[code] ?? a.city.split(",")[0], airport: AIRPORT[code] ?? a.name };
}

/** Classes that fly the route nonstop with a margin for winds and routing. */
function fits(nm: number): string[] {
  return CATEGORIES.filter((c) => c.slug !== "vip" && CLASS_SPECS[c.slug as CategorySlug].rangeNm >= nm * 1.1 && !(c.slug === "light" && nm > 1300) && !(c.slug === "ultra-long-range" && nm < 900)).map((c) => c.name);
}

/** "about 2 h 35 min", rounded to five minutes. */
export function typical(h: number) {
  const m = Math.max(45, Math.round((h * 60) / 5) * 5);
  const hh = Math.floor(m / 60), mm = m % 60;
  return `about ${hh ? `${hh} h` : ""}${hh && mm ? " " : ""}${mm ? `${mm} min` : ""}`;
}

function mk(slug: string, from: string, to: string, blurb: string): RouteInfo {
  const a = findAirport(from)!, b = findAirport(to)!;
  const nm = gcNm(a, b);
  const sm = CLASS_SPECS["super-midsize"];
  const hrs = (nm * 1.08) / sm.cruiseKts + 0.3;
  return { slug, from: end(from), to: end(to), distanceNm: Math.round(nm / 10) * 10, typicalCategories: fits(nm), flightTime: typical(hrs), blurb };
}

routes.push(
  mk("dallas-to-cabo-san-lucas", "KDAL", "MMSD", "The most requested international leg from Dallas for holidays and long weekends. Midsize jets fly it nonstop, and customs clears on arrival at Los Cabos."),
  mk("dallas-to-cancun", "KDAL", "MMUN", "A short international trip across the Gulf to Cancun, Tulum and the Riviera Maya. Light jets can make it; a midsize adds room for resort luggage."),
  mk("dallas-to-vail", "KDAL", "KEGE", "Eagle County serves Vail and Beaver Creek and takes larger cabins than Aspen, which helps ski groups with full bags."),
  mk("dallas-to-jackson-hole", "KDAL", "KJAC", "A ski and summer route into Grand Teton country. Altitude and terrain favor midsize and larger jets with strong climb performance."),
  mk("dallas-to-palm-beach", "KDAL", "KPBI", "Texas to the Palm Beach winter season, nonstop in a midsize or larger. Holiday weeks are the busiest of the year on this route."),
  mk("dallas-to-miami", "KDAL", "KOPF", "Dallas to Miami for business, Art Basel and onward Caribbean trips. Opa locka keeps the arrival clear of airline traffic."),
  mk("dallas-to-nashville", "KDAL", "KBNA", "A quick trip for health care, music and event weekends. Light jets cover it easily in under two hours."),
  mk("dallas-to-chicago", "KDAL", "KMDW", "A core corporate route between two financial centers. Midway puts you closest to the Loop."),
  mk("dallas-to-atlanta", "KDAL", "KPDK", "Peachtree DeKalb keeps the arrival close to Buckhead and away from the airline hub. A light jet covers it in about two hours."),
  mk("dallas-to-houston", "KDAL", "KHOU", "The Texas shuttle. Love Field to Hobby is about 45 minutes in the air, with no airline lines at either end."),
  mk("dallas-to-austin", "KDAL", "KAUS", "A short hop, often flown out and back the same day. Light jets are the efficient choice."),
  mk("dallas-to-san-jose", "KDAL", "KSJC", "Dallas to Silicon Valley for board meetings and investor days. A super midsize flies it nonstop against the westbound winds."),
  mk("dallas-to-washington-dc", "KDAL", "KIAD", "Dallas to the capital for government, defense and legal work. Passenger details are needed early for Washington security rules."),
  mk("dallas-to-boston", "KDAL", "KBED", "Hanscom Field avoids Logan's airline traffic and sits close to Cambridge and the western suburbs."),
  mk("dallas-to-london", "KDAL", "EGGW", "Transatlantic nonstop from Texas calls for an ultra long range jet. Smaller cabins can make it with a fuel stop."),
  mk("dallas-to-orange-county", "KDAL", "KSNA", "Dallas to Newport Beach and Irvine. John Wayne's noise rules set the arrival window, which the operator plans for."),
  mk("dallas-to-new-orleans", "KDAL", "KMSY", "A short flight for events, Mardi Gras and the Gulf Coast. Light jets fit most groups."),
  mk("dallas-to-nassau", "KDAL", "MYNN", "Texas to the Bahamas nonstop in a midsize or larger. Passports and Bahamas entry forms are required."),
  mk("fort-worth-to-aspen", "KFTW", "KASE", "Meacham to Aspen skips the drive to Dallas. Aircraft choice is set by Aspen's altitude and runway."),
  mk("houston-to-aspen", "KHOU", "KASE", "Houston to the slopes. Aspen's altitude limits loads, so the operator confirms passengers and bags before quoting."),
  mk("houston-to-teterboro", "KHOU", "KTEB", "The energy corridor to Manhattan. Super midsize jets fly it nonstop with room to work."),
  mk("houston-to-cabo-san-lucas", "KHOU", "MMSD", "A favorite Gulf Coast escape to Los Cabos. Midsize jets fly it nonstop, with customs on arrival."),
  mk("austin-to-teterboro", "KAUS", "KTEB", "Austin to New York for technology and finance meetings. A super midsize keeps it nonstop in any season."),
  mk("austin-to-los-angeles", "KAUS", "KVNY", "Austin to Van Nuys for media and entertainment work. Westbound winds favor a super midsize."),
  mk("teterboro-to-aspen", "KTEB", "KASE", "New York to Aspen for the holidays and summer. Aspen's altitude limits some cabins, so book the right jet early."),
  mk("teterboro-to-london", "KTEB", "EGGW", "The classic transatlantic business route. Heavy and ultra long range jets fly it nonstop overnight."),
  mk("teterboro-to-paris", "KTEB", "LFPB", "New York to Le Bourget, minutes from central Paris. Heavy jets and larger fly it nonstop."),
  mk("teterboro-to-nassau", "KTEB", "MYNN", "Manhattan to the Bahamas in under three hours. Bahamas entry rules apply to every passenger."),
  mk("teterboro-to-st-maarten", "KTEB", "TNCM", "The winter route to St. Maarten and onward to St. Barths. Midsize jets and larger fly it nonstop."),
  mk("teterboro-to-naples", "KTEB", "KAPF", "New York to Naples for the Gulf Coast season. Light and midsize jets suit the airport."),
  mk("westchester-to-palm-beach", "KHPN", "KPBI", "Greenwich and Westchester to Palm Beach, one of the busiest winter routes on the East Coast."),
  mk("boston-to-palm-beach", "KBED", "KPBI", "Hanscom to Palm Beach for the winter season. Book holiday weeks early."),
  mk("van-nuys-to-aspen", "KVNY", "KASE", "Los Angeles to Aspen for ski season and summer. Aircraft choice depends on Aspen's altitude and runway."),
  mk("van-nuys-to-cabo-san-lucas", "KVNY", "MMSD", "Los Angeles to Los Cabos in about two hours. Light jets can make it; customs clears on arrival."),
  mk("van-nuys-to-sun-valley", "KVNY", "KSUN", "Los Angeles to Sun Valley for ski weeks and summer. The operator plans a backup airport for winter weather."),
  mk("van-nuys-to-scottsdale", "KVNY", "KSDL", "A short desert hop for golf, spring training and resort weekends."),
  mk("van-nuys-to-lake-tahoe", "KVNY", "KTRK", "Los Angeles to Truckee for the North Shore. Altitude and winter storms shape the plan."),
  mk("miami-to-nassau", "KOPF", "MYNN", "Under an hour from Opa locka to Nassau. Light jets are ideal."),
  mk("chicago-to-aspen", "KMDW", "KASE", "Chicago to Aspen for the ski season. Aspen's altitude favors jets with strong climb performance."),
  mk("atlanta-to-teterboro", "KPDK", "KTEB", "Peachtree DeKalb to Teterboro, a steady corporate route. Light and midsize jets fly it in about two hours."),
  mk("denver-to-scottsdale", "KAPA", "KSDL", "Centennial to Scottsdale for golf and the winter season. Light jets cover it easily."),
  mk("las-vegas-to-teterboro", "KLAS", "KTEB", "Las Vegas to New York after conventions and events. A super midsize flies it nonstop eastbound."),
  mk("nashville-to-teterboro", "KBNA", "KTEB", "Nashville to New York for health care, music and finance meetings. Light jets make it in about two hours.")
);

/** Routes that start or end at any of these airports. */
export function routesFor(codes: string[]) {
  return routes.filter((r) => codes.includes(r.from.code) || codes.includes(r.to.code));
}

export function getRoute(slug: string) {
  return routes.find((r) => r.slug === slug);
}
