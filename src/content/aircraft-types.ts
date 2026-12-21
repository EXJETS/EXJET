import type { CategorySlug } from "@/lib/catalog";

// Aircraft guide: /aircraft/[slug]. Figures are manufacturer published values
// (checked Dec 21 2026 against maker spec sheets, or aviation press for out of production types),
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
  /** Range or other difference that matters for a variant. */
  variantNote?: string;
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
    seats: "6 to 7", rangeNm: 1900, cruiseKts: 415, cabinHeightFt: 4.8, standUp: false,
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
    slug: "citation-xls", name: "Citation XLS", maker: "Cessna", category: "midsize", variants: "Citation XLS+, XL and Excel", variantNote: "The earlier Excel and XL fly less, about 1,600 to 1,900 nm.",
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
    slug: "citation-x", name: "Citation X", maker: "Cessna", category: "super-midsize",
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
    slug: "falcon-2000", name: "Falcon 2000", maker: "Dassault", category: "heavy", variants: "Falcon 2000EX, LX, LXS and S", variantNote: "The 2000S flies about 3,350 nm.",
    seats: "8 to 10", rangeNm: 4000, cruiseKts: 460, cabinHeightFt: 6.2, standUp: true,
    blurb: "A large cabin twin known for short field performance and efficiency, popular for mountain airports and long domestic days.",
    bestFor: "Large cabin comfort into demanding airports", photo: "/images/dassault-falcon-2000-mountains.webp",
    keywords: ["Falcon 2000 charter", "Falcon 2000LXS charter", "Falcon 2000 private jet"],
  },
  {
    slug: "gulfstream-g450", name: "Gulfstream G450", maker: "Gulfstream", category: "heavy", variants: "Gulfstream GIV, GIV-SP, G400 and G350", variantNote: "The GIV, GIV-SP and G400 (the GIV-SP based jet, not the new Gulfstream G400) fly about 4,000 nm.",
    seats: "12 to 14", rangeNm: 4300, cruiseKts: 470, cabinHeightFt: 6.2, standUp: true,
    blurb: "A classic large cabin Gulfstream with transatlantic range from the East Coast and a separate aft lounge.",
    bestFor: "Transatlantic from the East Coast and large groups", photo: "/images/gulfstream-g450-coast.webp",
    keywords: ["Gulfstream G450 charter", "GIV-SP charter", "G450 cost per hour", "Gulfstream IV charter", "Gulfstream G400 charter"],
  },
  {
    slug: "gulfstream-g550", name: "Gulfstream G550", maker: "Gulfstream", category: "ultra-long-range", variants: "Gulfstream GV",
    seats: "12 to 16", rangeNm: 6700, cruiseKts: 490, cabinHeightFt: 6.2, standUp: true,
    blurb: "The long range standard for two decades. It links the United States with Europe, the Middle East and Asia with one stop or none.",
    bestFor: "Intercontinental nonstop", photo: "/images/gulfstream-g550-hills.webp",
    keywords: ["Gulfstream G550 charter", "G550 private jet", "G550 cost per hour", "Gulfstream V charter"],
  },
  {
    slug: "gulfstream-g650", name: "Gulfstream G650", maker: "Gulfstream", category: "ultra-long-range", variants: "Gulfstream G650ER", variantNote: "The G650ER flies about 7,500 nm.",
    seats: "12 to 16", rangeNm: 7000, cruiseKts: 490, cabinHeightFt: 6.3, standUp: true,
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
    slug: "global-6000", name: "Global 6000", maker: "Bombardier", category: "ultra-long-range", variants: "Global 6500, Global Express and XRS", variantNote: "The Global 6500 flies about 6,600 nm.",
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
    slug: "falcon-7x", name: "Falcon 7X", maker: "Dassault", category: "ultra-long-range", variants: "Falcon 8X", variantNote: "The 8X flies about 6,450 nm.",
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
    seats: "13 to 36", rangeNm: 6000, cruiseKts: 450, cabinHeightFt: 7.0, standUp: true,
    blurb: "A 737 with a private cabin, often fitted with a bedroom, a conference room and a shower. Layouts vary by aircraft.",
    bestFor: "Delegations, teams and long trips with a large party", photo: "/images/boeing-bbj-clouds.webp",
    keywords: ["Boeing Business Jet charter", "BBJ charter", "VIP airliner charter"],
  },
  // Dec 21 2026: approved types added. Figures are rounded manufacturer values for the variant named.
  {
    slug: "citation-cj2", name: "Citation CJ2", maker: "Cessna", category: "light", variants: "Citation CJ2+",
    seats: "6", rangeNm: 1500, cruiseKts: 410, cabinHeightFt: 4.8, standUp: false,
    blurb: "A light twin with a quiet cabin and short field reach, well suited to quick regional hops.",
    bestFor: "Short regional trips for up to six",
    keywords: ["Citation CJ2 charter", "CJ2 plus charter", "Citation CJ2 private jet"],
  },
  {
    slug: "pilatus-pc-24", name: "Pilatus PC-24", maker: "Pilatus", category: "light",
    seats: "6 to 8", rangeNm: 2000, cruiseKts: 440, cabinHeightFt: 5.1, standUp: false,
    blurb: "A light jet with a large cargo door and the ability to use short and even unpaved runways other jets cannot.",
    bestFor: "Short runways and small airports close to home",
    keywords: ["Pilatus PC-24 charter", "PC-24 private jet", "PC-24 charter cost"],
  },
  {
    slug: "learjet-40", name: "Learjet 40", maker: "Learjet", category: "light", variants: "Learjet 40XR, 45 and 45XR", variantNote: "The 45 and 45XR fly about 2,100 nm.",
    seats: "6", rangeNm: 1700, cruiseKts: 460, cabinHeightFt: 4.9, standUp: false,
    blurb: "A fast light jet with a quick climb, built for short regional trips at airliner speed.",
    bestFor: "Fast regional trips for up to six",
    keywords: ["Learjet 40 charter", "Learjet 40XR charter", "Learjet 40 private jet", "Learjet 45 charter"],
  },
  {
    slug: "learjet-75", name: "Learjet 75", maker: "Learjet", category: "light", variants: "Learjet 70 and 75 Liberty",
    seats: "6 to 8", rangeNm: 2000, cruiseKts: 460, cabinHeightFt: 4.9, standUp: false,
    blurb: "The newest Learjet, with a modern flight deck, a quiet cabin and strong speed for its class.",
    bestFor: "Fast regional trips with modern avionics",
    keywords: ["Learjet 75 charter", "Learjet 75 Liberty charter", "Learjet 75 private jet", "Learjet 70 charter"],
  },
  {
    slug: "learjet-60", name: "Learjet 60", maker: "Learjet", category: "midsize", variants: "Learjet 60XR",
    seats: "7 to 8", rangeNm: 2400, cruiseKts: 460, cabinHeightFt: 5.7, standUp: false,
    blurb: "A fast midsize jet with transcontinental range on one stop, known for strong climb and cruise speed.",
    bestFor: "Fast midsize trips of two to four hours",
    keywords: ["Learjet 60 charter", "Learjet 60XR charter", "Learjet 60 private jet"],
  },
  {
    slug: "hawker-800xp", name: "Hawker 800XP", maker: "Hawker", category: "midsize", variants: "Hawker 750, 850XP, 900XP and 1000", variantNote: "The 900XP and 1000 fly about 2,900 nm.",
    seats: "7 to 8", rangeNm: 2500, cruiseKts: 440, cabinHeightFt: 5.8, standUp: true,
    blurb: "A roomy midsize cabin with a full galley and good baggage space, long a charter favorite for two to four hour trips.",
    bestFor: "Midsize comfort on two to four hour trips",
    keywords: ["Hawker 800XP charter", "Hawker 900XP charter", "Hawker 850XP charter", "Hawker 750 charter", "Hawker 1000 charter"],
  },
  {
    slug: "citation-sovereign", name: "Citation Sovereign", maker: "Cessna", category: "super-midsize", variants: "Citation Sovereign+", variantNote: "The Sovereign+ flies about 3,200 nm.",
    seats: "8 to 9", rangeNm: 2700, cruiseKts: 450, cabinHeightFt: 5.7, standUp: true,
    blurb: "A stand up cabin with coast to coast reach on one stop or less and strong short runway performance.",
    bestFor: "Long domestic days from shorter runways",
    keywords: ["Citation Sovereign charter", "Sovereign plus charter", "Citation Sovereign private jet"],
  },
  {
    slug: "gulfstream-g200", name: "Gulfstream G200", maker: "Gulfstream", category: "super-midsize",
    seats: "8 to 10", rangeNm: 3400, cruiseKts: 460, cabinHeightFt: 6.3, standUp: true,
    blurb: "A wide super midsize cabin with full stand up headroom and coast to coast range.",
    bestFor: "Coast to coast nonstop in a wide cabin",
    keywords: ["Gulfstream G200 charter", "G200 private jet", "G200 cost per hour"],
  },
  {
    slug: "legacy-650", name: "Legacy 650", maker: "Embraer", category: "heavy", variants: "Legacy 600 and 650E",
    seats: "13 to 14", rangeNm: 3900, cruiseKts: 460, cabinHeightFt: 6.0, standUp: true,
    blurb: "A long three zone cabin with walk in baggage access in flight, built for large groups on long domestic and transatlantic trips.",
    bestFor: "Large groups with plenty of baggage",
    keywords: ["Legacy 650 charter", "Legacy 600 charter", "Embraer Legacy private jet"],
  },
  {
    slug: "falcon-900", name: "Falcon 900", maker: "Dassault", category: "heavy", variants: "Falcon 900EX, DX and LX",
    seats: "12 to 14", rangeNm: 4700, cruiseKts: 460, cabinHeightFt: 6.2, standUp: true,
    blurb: "A three engine large cabin jet with transatlantic range and access to short and high airports.",
    bestFor: "Transatlantic trips into demanding airports",
    keywords: ["Falcon 900 charter", "Falcon 900LX charter", "Falcon 900EX charter"],
  },
  {
    slug: "gulfstream-g500", name: "Gulfstream G500", maker: "Gulfstream", category: "ultra-long-range",
    seats: "13 to 16", rangeNm: 5300, cruiseKts: 490, cabinHeightFt: 6.2, standUp: true,
    blurb: "A newer generation Gulfstream with a wide, quiet cabin, large windows and fast intercontinental legs.",
    bestFor: "Fast transatlantic trips in a new cabin",
    keywords: ["Gulfstream G500 charter", "G500 private jet", "G500 cost per hour"],
  },
  {
    slug: "gulfstream-g600", name: "Gulfstream G600", maker: "Gulfstream", category: "ultra-long-range",
    seats: "13 to 16", rangeNm: 6600, cruiseKts: 490, cabinHeightFt: 6.2, standUp: true,
    blurb: "The longer range sibling of the G500, linking the United States with Europe and the Middle East nonstop.",
    bestFor: "Intercontinental nonstop in a new cabin",
    keywords: ["Gulfstream G600 charter", "G600 private jet", "G600 cost per hour"],
  },
  {
    slug: "gulfstream-g800", name: "Gulfstream G800", maker: "Gulfstream", category: "ultra-long-range",
    seats: "13 to 19", rangeNm: 8200, cruiseKts: 490, cabinHeightFt: 6.2, standUp: true,
    blurb: "Gulfstream's longest range jet, with the reach to join almost any two cities nonstop.",
    bestFor: "The longest nonstop routes",
    keywords: ["Gulfstream G800 charter", "G800 private jet", "G800 cost per hour"],
  },
  {
    slug: "global-5500", name: "Global 5500", maker: "Bombardier", category: "ultra-long-range", variants: "Global 5000", variantNote: "The Global 5000 flies about 5,200 nm.",
    seats: "12 to 14", rangeNm: 5900, cruiseKts: 480, cabinHeightFt: 6.2, standUp: true,
    blurb: "A wide Global cabin with intercontinental range, a step below the Global 6500 in length.",
    bestFor: "Intercontinental trips for mid size groups",
    keywords: ["Global 5500 charter", "Global 5000 charter", "Bombardier Global charter"],
  },
  {
    slug: "falcon-6x", name: "Falcon 6X", maker: "Dassault", category: "ultra-long-range",
    seats: "12 to 16", rangeNm: 5500, cruiseKts: 480, cabinHeightFt: 6.5, standUp: true,
    blurb: "Dassault's widest and tallest cabin, with a skylight and long range for transatlantic and transcontinental trips.",
    bestFor: "Transatlantic trips in the tallest cabin of its class",
    keywords: ["Falcon 6X charter", "Falcon 6X private jet", "Dassault Falcon 6X"],
  },
  {
    slug: "lineage-1000", name: "Lineage 1000", maker: "Embraer", category: "vip", variants: "Lineage 1000E",
    seats: "13 to 19", rangeNm: 4600, cruiseKts: 450, cabinHeightFt: 6.6, standUp: true,
    blurb: "A business configured airliner with five cabin zones, often including a bedroom and shower. Layouts vary by aircraft.",
    bestFor: "Executive groups who want airliner space",
    keywords: ["Lineage 1000 charter", "Embraer Lineage charter", "VIP jet charter"],
  },
  {
    slug: "airbus-acj", name: "Airbus ACJ", maker: "Airbus", category: "vip", variants: "ACJ319neo, ACJ320neo and earlier ACJ318, ACJ319 and ACJ320", variantNote: "Range shown is the ACJ320neo; earlier models fly less.",
    seats: "19 to 50", rangeNm: 6000, cruiseKts: 450, cabinHeightFt: 7.4, standUp: true,
    blurb: "An Airbus single aisle airliner with a private cabin, the widest in its class. Layouts vary by aircraft.",
    bestFor: "Delegations, teams and long trips with a large party",
    keywords: ["Airbus ACJ charter", "ACJ319 charter", "VIP airliner charter"],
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
