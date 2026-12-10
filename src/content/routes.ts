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
    typicalCategories: ["Midsize", "Super Midsize", "Heavy"],
    flightTime: "about 2 h 50 min",
    blurb:
      "One of the busiest business aviation corridors in the country, linking the Dallas financial and corporate base with the New York metro area. Teterboro sits a short drive from Midtown Manhattan, and the eastbound leg often benefits from tailwinds. Midsize and super midsize jets fly it nonstop with room to spare.",
  },
  {
    slug: "dallas-to-van-nuys",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KVNY", city: "Los Angeles", airport: "Van Nuys Airport" },
    distanceNm: 1080,
    typicalCategories: ["Midsize", "Super Midsize", "Heavy"],
    flightTime: "about 3 h 15 min",
    blurb:
      "A core transcontinental leg for entertainment, real estate and private equity travel. Van Nuys is one of the most active general aviation airports in the world and serves the San Fernando Valley, Beverly Hills and the Westside. Westbound headwinds can add time, so a super midsize cabin is a comfortable choice.",
  },
  {
    slug: "teterboro-to-palm-beach",
    from: { code: "KTEB", city: "New York", airport: "Teterboro Airport" },
    to: { code: "KPBI", city: "West Palm Beach", airport: "Palm Beach International Airport" },
    distanceNm: 900,
    typicalCategories: ["Light", "Midsize", "Super Midsize", "Heavy"],
    flightTime: "about 2 h 25 min",
    blurb:
      "The classic winter season route between Manhattan and Palm Beach. Demand peaks from late fall through spring, particularly around holidays, so booking early improves aircraft choice. Light jets can make the trip, while larger cabins add comfort and baggage space for longer stays.",
  },
  {
    slug: "teterboro-to-van-nuys",
    from: { code: "KTEB", city: "New York", airport: "Teterboro Airport" },
    to: { code: "KVNY", city: "Los Angeles", airport: "Van Nuys Airport" },
    distanceNm: 2130,
    typicalCategories: ["Super Midsize", "Heavy", "Ultra Long Range"],
    flightTime: "about 5 h 30 min",
    blurb:
      "The definitive coast to coast business aviation flight. Westbound winter jet streams make true nonstop capability important, which is why super midsize and heavy jets dominate this route. Eastbound legs are typically shorter thanks to prevailing tailwinds.",
  },
  {
    slug: "van-nuys-to-las-vegas",
    from: { code: "KVNY", city: "Los Angeles", airport: "Van Nuys Airport" },
    to: { code: "KLAS", city: "Las Vegas", airport: "Harry Reid International Airport" },
    distanceNm: 200,
    typicalCategories: ["Light", "Midsize", "Super Midsize"],
    flightTime: "about 50 min",
    blurb:
      "A short hop that replaces a long desert drive with under an hour in the air. Popular for events, conventions and weekend travel, it suits light jets well. Fixed base operators at Las Vegas handle a high volume of private arrivals during major events, so plan ahead for those dates.",
  },
  {
    slug: "dallas-to-aspen",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KASE", city: "Aspen", airport: "Aspen Pitkin County Airport" },
    distanceNm: 620,
    typicalCategories: ["Light", "Midsize", "Super Midsize"],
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
    typicalCategories: ["Midsize", "Super Midsize", "Heavy"],
    flightTime: "about 2 h 30 min",
    blurb:
      "A high demand route connecting New York with South Florida's business aviation hub. Opa Locka Executive serves Miami without the congestion of the main commercial airport. Traffic is heaviest in winter and around major events such as art and boat shows.",
  },
  {
    slug: "dallas-to-scottsdale",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KSDL", city: "Scottsdale", airport: "Scottsdale Airport" },
    distanceNm: 760,
    typicalCategories: ["Light", "Midsize", "Super Midsize"],
    flightTime: "about 2 h 15 min",
    blurb:
      "A popular route for golf, resort and business travel, especially from fall through spring. Scottsdale Airport is a dedicated general aviation field close to resorts and corporate offices. Expect heavy demand during major golf and car auction events in the first quarter.",
  },
  {
    slug: "chicago-to-palm-beach",
    from: { code: "KMDW", city: "Chicago", airport: "Chicago Midway International Airport" },
    to: { code: "KPBI", city: "West Palm Beach", airport: "Palm Beach International Airport" },
    distanceNm: 980,
    typicalCategories: ["Midsize", "Super Midsize", "Heavy"],
    flightTime: "about 2 h 35 min",
    blurb:
      "A steady winter migration route from the Midwest to South Florida. Midway offers convenient access to the Loop and the south and west suburbs. In winter, plan for possible de icing on departure from Chicago.",
  },
  {
    slug: "addison-to-denver-centennial",
    from: { code: "KADS", city: "Dallas", airport: "Addison Airport" },
    to: { code: "KAPA", city: "Denver", airport: "Centennial Airport" },
    distanceNm: 550,
    typicalCategories: ["Light", "Midsize", "Super Midsize"],
    flightTime: "about 1 h 45 min",
    blurb:
      "A practical corporate shuttle between north Dallas and the Denver Tech Center area. Centennial is one of the busiest general aviation airports in the country and a common gateway for onward mountain travel. Light jets cover the distance comfortably.",
  },
  {
    slug: "dallas-to-las-vegas",
    from: { code: "KDAL", city: "Dallas", airport: "Dallas Love Field" },
    to: { code: "KLAS", city: "Las Vegas", airport: "Harry Reid International Airport" },
    distanceNm: 930,
    typicalCategories: ["Midsize", "Super Midsize", "Heavy"],
    flightTime: "about 2 h 45 min",
    blurb:
      "A frequent route for conventions, sporting events and entertainment. Westbound flights face prevailing headwinds, so a midsize jet or larger keeps the trip nonstop with full passengers and bags. During major events, parking at Las Vegas can be limited and should be confirmed early.",
  },
];

export function getRoute(slug: string) {
  return routes.find((r) => r.slug === slug);
}
