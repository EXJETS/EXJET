import type { CategorySlug } from "@/lib/catalog";

// Aircraft guide: /aircraft/[slug]. Figures are manufacturer published values,
// rounded, for the current or most common variant. Seats are typical charter
// layouts, not the certified maximum. Real range depends on passengers, bags,
// winds and airports; the operator confirms on the quote. Photos only where
// the photo shows the same type.

export type AircraftType = {
  slug: string;
  name: string;
  maker: string;
  category: CategorySlug;
  /** Also covers these variants. */
  variants?: string;
  seats: string;
  rangeNm: number;
  cruiseKts: number;
  cabinHeightFt: number;
  standUp: boolean;
  blurb: string;
  bestFor: string;
  photo?: string;
  keywords: string[];
};

export const aircraftTypes: AircraftType[] = [
  {
    slug: "phenom-300", name: "Phenom 300", maker: "Embraer", category: "light", variants: "Phenom 300E",
    seats: "6 to 7", rangeNm: 2000, cruiseKts: 450, cabinHeightFt: 4.9, standUp: false,
    blurb: "The best selling light jet of the past decade, with a quick climb, a private lavatory and real baggage space for its class.",
    bestFor: "Regional trips of up to three hours for small groups", photo: "/images/embraer-phenom-300-water.webp",
    keywords: ["Phenom 300 charter", "Phenom 300 private jet", "Phenom 300E charter cost"],
  },
  {
    slug: "citation-cj3", name: "Citation CJ3", maker: "Cessna", category: "light", variants: "Citation CJ3+",
    seats: "6 to 7", rangeNm: 2000, cruiseKts: 415, cabinHeightFt: 4.8, standUp: false,
    blurb: "A proven light jet that uses short runways other jets cannot, which opens up smaller airports close to home or resort.",
    bestFor: "Short regional trips and small airports",
    keywords: ["Citation CJ3 charter", "CJ3 private jet", "Citation CJ3 plus charter"],
  },
  {
    slug: "citation-cj4", name: "Citation CJ4", maker: "Cessna", category: "light", variants: "Citation CJ4 Gen2",
    seats: "6 to 8", rangeNm: 2100, cruiseKts: 450, cabinHeightFt: 4.8, standUp: false,
    blurb: "The largest of the Citation CJ line, with more speed and range than the CJ3 and the same easy access to smaller airports.",
    bestFor: "Two to three hour trips with a light jet budget",
    keywords: ["Citation CJ4 charter", "CJ4 private jet", "Citation CJ4 cost per hour"],
  },
  {
    slug: "citation-xls", name: "Citation XLS", maker: "Cessna", category: "midsize", variants: "Citation XLS+ and Excel",
    seats: "7 to 9", rangeNm: 2100, cruiseKts: 440, cabinHeightFt: 5.7, standUp: true,
    blurb: "The most common midsize charter jet in the United States. A stand up cabin, a full lavatory and reliable short field performance.",
    bestFor: "Two to three hour business trips with a full team", photo: "/images/cessna-citation-xls-mountains.webp",
    keywords: ["Citation XLS charter", "Citation XLS+ private jet", "midsize jet charter XLS"],
  },
  {
    slug: "citation-latitude", name: "Citation Latitude", maker: "Cessna", category: "midsize",
    seats: "7 to 9", rangeNm: 2700, cruiseKts: 440, cabinHeightFt: 6.0, standUp: true,
    blurb: "A six foot cabin with a flat floor, wider than most midsize jets, and the range to cross the country with a fuel stop to spare.",
    bestFor: "Coast to coast with one stop, cabin comfort on longer days",
    keywords: ["Citation Latitude charter", "Latitude private jet", "Citation Latitude cost per hour"],
  },
  {
    slug: "praetor-500", name: "Praetor 500", maker: "Embraer", category: "midsize", variants: "Legacy 450",
    seats: "7 to 9", rangeNm: 3300, cruiseKts: 465, cabinHeightFt: 6.0, standUp: true,
    blurb: "A midsize jet with super midsize range. It flies most coast to coast trips nonstop and has a flat floor cabin.",
    bestFor: "Nonstop transcontinental on a midsize budget",
    keywords: ["Praetor 500 charter", "Legacy 450 charter", "Praetor 500 private jet"],
  },
  {
    slug: "challenger-350", name: "Challenger 350", maker: "Bombardier", category: "super-midsize", variants: "Challenger 300",
    seats: "8 to 10", rangeNm: 3200, cruiseKts: 460, cabinHeightFt: 6.1, standUp: true,
    blurb: "The benchmark super midsize jet. A wide, quiet cabin, a full galley and nonstop range between the coasts.",
    bestFor: "Coast to coast nonstop with a full team",
    keywords: ["Challenger 350 charter", "Challenger 300 charter", "Challenger 350 cost per hour", "Challenger 350 private jet"],
  },
  {
    slug: "challenger-3500", name: "Challenger 3500", maker: "Bombardier", category: "super-midsize",
    seats: "8 to 10", rangeNm: 3400, cruiseKts: 460, cabinHeightFt: 6.1, standUp: true,
    blurb: "The newest Challenger, with a refreshed cabin, a lower cabin altitude and the same proven airframe as the 350.",
    bestFor: "Coast to coast nonstop in the newest super midsize cabin", photo: "/images/bombardier-challenger-3500-water.webp",
    keywords: ["Challenger 3500 charter", "Challenger 3500 private jet", "Challenger 3500 cost per hour"],
  },
  {
    slug: "citation-x", name: "Citation X", maker: "Cessna", category: "super-midsize", variants: "Citation X+",
    seats: "8 to 9", rangeNm: 3200, cruiseKts: 510, cabinHeightFt: 5.7, standUp: true,
    blurb: "One of the fastest business jets ever built. On long routes it saves real time over every other super midsize.",
    bestFor: "Time critical trips across the country",
    keywords: ["Citation X charter", "Citation X private jet", "fastest private jet charter"],
  },
  {
    slug: "gulfstream-g280", name: "Gulfstream G280", maker: "Gulfstream", category: "super-midsize",
    seats: "8 to 10", rangeNm: 3600, cruiseKts: 470, cabinHeightFt: 6.1, standUp: true,
    blurb: "Gulfstream's super midsize, with long range for its class and the signature large oval windows.",
    bestFor: "Long nonstop domestic trips and Caribbean flights",
    keywords: ["Gulfstream G280 charter", "G280 private jet", "G280 cost per hour"],
  },
  {
    slug: "citation-longitude", name: "Citation Longitude", maker: "Cessna", category: "super-midsize",
    seats: "8 to 10", rangeNm: 3500, cruiseKts: 470, cabinHeightFt: 6.0, standUp: true,
    blurb: "Cessna's largest current jet, with a very quiet cabin and a flat floor from cockpit to tail.",
    bestFor: "Coast to coast nonstop in a quiet cabin",
    keywords: ["Citation Longitude charter", "Longitude private jet"],
  },
  {
    slug: "praetor-600", name: "Praetor 600", maker: "Embraer", category: "super-midsize", variants: "Legacy 500",
    seats: "8 to 10", rangeNm: 4000, cruiseKts: 465, cabinHeightFt: 6.0, standUp: true,
    blurb: "The longest range super midsize jet, able to reach Europe from the East Coast nonstop in good conditions.",
    bestFor: "Long nonstop trips, including East Coast to Europe",
    keywords: ["Praetor 600 charter", "Legacy 500 charter", "Praetor 600 private jet"],
  },
  {
    slug: "challenger-650", name: "Challenger 650", maker: "Bombardier", category: "heavy", variants: "Challenger 604 and 605",
    seats: "10 to 12", rangeNm: 4000, cruiseKts: 460, cabinHeightFt: 6.0, standUp: true,
    blurb: "The widest cabin in its class, with room for a full dining area and a forward galley. A workhorse for long domestic and transatlantic trips with a stop.",
    bestFor: "Larger groups and long domestic flights",
    keywords: ["Challenger 650 charter", "Challenger 605 charter", "Challenger 604 charter", "heavy jet charter"],
  },
  {
    slug: "falcon-2000", name: "Falcon 2000", maker: "Dassault", category: "heavy", variants: "Falcon 2000EX and LXS",
    seats: "8 to 10", rangeNm: 4000, cruiseKts: 460, cabinHeightFt: 6.2, standUp: true,
    blurb: "A large cabin twin known for short field performance and efficiency, popular for mountain airports and long domestic days.",
    bestFor: "Large cabin comfort into demanding airports", photo: "/images/dassault-falcon-2000-mountains.webp",
    keywords: ["Falcon 2000 charter", "Falcon 2000LXS charter", "Falcon 2000 private jet"],
  },
  {
    slug: "gulfstream-g450", name: "Gulfstream G450", maker: "Gulfstream", category: "heavy", variants: "Gulfstream GIV-SP",
    seats: "12 to 14", rangeNm: 4300, cruiseKts: 470, cabinHeightFt: 6.2, standUp: true,
    blurb: "A classic large cabin Gulfstream with transatlantic range from the East Coast and a separate aft lounge.",
    bestFor: "Transatlantic from the East Coast and large groups", photo: "/images/gulfstream-g450-coast.webp",
    keywords: ["Gulfstream G450 charter", "GIV-SP charter", "G450 cost per hour", "Gulfstream IV charter"],
  },
  {
    slug: "gulfstream-g550", name: "Gulfstream G550", maker: "Gulfstream", category: "ultra-long-range", variants: "Gulfstream GV",
    seats: "12 to 16", rangeNm: 6700, cruiseKts: 490, cabinHeightFt: 6.2, standUp: true,
    blurb: "The long range standard for two decades. It links the United States with Europe, the Middle East and Asia with one stop or none.",
    bestFor: "Intercontinental nonstop", photo: "/images/gulfstream-g550-hills.webp",
    keywords: ["Gulfstream G550 charter", "G550 private jet", "G550 cost per hour", "Gulfstream V charter"],
  },
  {
    slug: "gulfstream-g650", name: "Gulfstream G650", maker: "Gulfstream", category: "ultra-long-range", variants: "Gulfstream G650ER",
    seats: "12 to 16", rangeNm: 7000, cruiseKts: 490, cabinHeightFt: 6.4, standUp: true,
    blurb: "A fast, wide cabin ultra long range jet. The ER version reaches about 7,500 nm, enough for New York to Hong Kong nonstop.",
    bestFor: "The longest nonstop trips in a wide cabin",
    keywords: ["Gulfstream G650 charter", "G650ER charter", "G650 cost per hour", "G650 private jet"],
  },
  {
    slug: "gulfstream-g700", name: "Gulfstream G700", maker: "Gulfstream", category: "ultra-long-range",
    seats: "13 to 19", rangeNm: 7750, cruiseKts: 490, cabinHeightFt: 6.3, standUp: true,
    blurb: "Gulfstream's flagship, with up to five living areas and some of the largest windows in business aviation.",
    bestFor: "Flagship comfort on any intercontinental route", photo: "/images/gulfstream-g700-water.webp",
    keywords: ["Gulfstream G700 charter", "G700 private jet", "G700 cost per hour"],
  },
  {
    slug: "global-6000", name: "Global 6000", maker: "Bombardier", category: "ultra-long-range", variants: "Global 6500 and Global Express",
    seats: "12 to 16", rangeNm: 6000, cruiseKts: 480, cabinHeightFt: 6.2, standUp: true,
    blurb: "A wide three zone cabin with intercontinental range, a favorite for long overnight flights with a crew rest area.",
    bestFor: "Intercontinental trips with room to sleep",
    keywords: ["Global 6000 charter", "Global 6500 charter", "Global Express charter"],
  },
  {
    slug: "global-7500", name: "Global 7500", maker: "Bombardier", category: "ultra-long-range", variants: "Global 8000",
    seats: "14 to 17", rangeNm: 7700, cruiseKts: 490, cabinHeightFt: 6.2, standUp: true,
    blurb: "One of the largest purpose built business jets, with four living spaces and a dedicated crew suite.",
    bestFor: "The longest trips with a large party",
    keywords: ["Global 7500 charter", "Global 8000 charter", "Global 7500 private jet"],
  },
  {
    slug: "falcon-7x", name: "Falcon 7X", maker: "Dassault", category: "ultra-long-range", variants: "Falcon 8X",
    seats: "12 to 14", rangeNm: 5900, cruiseKts: 470, cabinHeightFt: 6.2, standUp: true,
    blurb: "A three engine long range jet that reaches short and high airports other long range jets avoid.",
    bestFor: "Long range trips into demanding airports",
    keywords: ["Falcon 7X charter", "Falcon 8X charter", "Falcon 7X private jet"],
  },
  {
    slug: "challenger-850", name: "Challenger 850", maker: "Bombardier", category: "vip",
    seats: "14 to 19", rangeNm: 2800, cruiseKts: 450, cabinHeightFt: 6.1, standUp: true,
    blurb: "A business configured regional airliner with a long cabin for teams, delegations and sports groups.",
    bestFor: "Large groups on domestic trips",
    keywords: ["Challenger 850 charter", "VIP jet charter for groups"],
  },
  {
    slug: "boeing-business-jet", name: "Boeing Business Jet", maker: "Boeing", category: "vip",
    seats: "19 to 50", rangeNm: 6000, cruiseKts: 450, cabinHeightFt: 7.0, standUp: true,
    blurb: "A 737 with a private cabin, often fitted with a bedroom, a conference room and a shower. Layouts vary by aircraft.",
    bestFor: "Delegations, teams and long trips with a large party", photo: "/images/boeing-bbj-clouds.webp",
    keywords: ["Boeing Business Jet charter", "BBJ charter", "VIP airliner charter"],
  },
];

export function getAircraftType(slug: string) {
  return aircraftTypes.find((t) => t.slug === slug);
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** Match a catalog type label ("Challenger 350", "Gulfstream G650") to a type page. */
export function typeByName(label: string) {
  const n = norm(label);
  return aircraftTypes.find((t) => norm(t.name) === n || norm(`${t.maker} ${t.name}`) === n || (t.variants ?? "").split(",").some((v) => norm(v) !== "" && norm(v) === n));
}
