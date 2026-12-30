// Destination pages: /private-jet-charter/[city]. Each city lists the
// business aviation airports EXJET quotes from, with a short note on each.
// Flight times, distances and estimates on the page are computed from the
// airport coordinates and EXJET's published class rates (src/lib/pricing.ts),
// so every page carries its own numbers. Copy: executive, short, private jets.

export type Region = "Texas" | "Northeast" | "Florida" | "Southeast" | "Midwest" | "Mountain West" | "West Coast" | "International";

export type CityInfo = {
  slug: string;
  name: string;
  /** State or country, for titles. */
  area: string;
  region: Region;
  /** Business aviation airports, preferred first. Codes from src/lib/airports.ts. */
  airports: { code: string; note: string }[];
  /** Two or three sentences on flying private here. */
  blurb: string;
  /** When demand peaks, if it does. */
  season?: string;
  /** Free keyword research (competitor titles and search phrasing), long tail first. */
  keywords: string[];
};

export const REGIONS: Region[] = ["Texas", "Northeast", "Florida", "Southeast", "Midwest", "Mountain West", "West Coast", "International"];

export const cities: CityInfo[] = [
  // Texas
  {
    slug: "dallas", name: "Dallas", area: "Texas", region: "Texas",
    airports: [
      { code: "KDAL", note: "Love Field, about 6 miles from downtown and Uptown. The usual choice for executives." },
      { code: "KADS", note: "Addison, in north Dallas, close to the Galleria, Plano and Frisco." },
      { code: "KRBD", note: "Dallas Executive, south of downtown, with quick ground access and little congestion." },
      { code: "KDFW", note: "DFW International. Used mainly for larger aircraft and international departures." },
    ],
    blurb: "Dallas is EXJET's home market and one of the busiest business aviation regions in the country. Four airports cover the metro, so the right departure point depends on where the day starts. Nonstop range from Dallas reaches both coasts in a super midsize jet.",
    keywords: ["private jet charter Dallas", "Dallas private jet", "Love Field private jet charter", "Addison private jet charter", "private jet Dallas Texas"],
  },
  {
    slug: "fort-worth", name: "Fort Worth", area: "Texas", region: "Texas",
    airports: [
      { code: "KFTW", note: "Meacham, a few minutes north of downtown Fort Worth." },
      { code: "KAFW", note: "Alliance, in north Fort Worth, with a long runway for heavy jets." },
      { code: "KFWS", note: "Spinks, south of the city, convenient for Burleson and Cleburne." },
    ],
    blurb: "Fort Worth has its own business aviation airports, separate from Dallas, which saves the drive east. Meacham serves downtown and the Cultural District; Alliance handles larger cabins with ease.",
    keywords: ["private jet charter Fort Worth", "Meacham private jet", "Fort Worth Alliance private jet", "private jet Fort Worth Texas"],
  },
  {
    slug: "houston", name: "Houston", area: "Texas", region: "Texas",
    airports: [
      { code: "KHOU", note: "Hobby, closest to downtown, the Texas Medical Center and Galveston Bay." },
      { code: "KIAH", note: "Bush Intercontinental, north of the city, for international departures and larger aircraft." },
    ],
    blurb: "Energy, medicine and finance keep Houston's private aviation busy year round. Hobby is the executive favorite for its short drive to downtown. Gulf Coast weather can move times in summer storm season, so the operator plans each departure around it.",
    season: "Thunderstorms are common June through September.",
    keywords: ["private jet charter Houston", "Houston Hobby private jet", "private jet Houston Texas", "Houston jet charter"],
  },
  {
    slug: "austin", name: "Austin", area: "Texas", region: "Texas",
    airports: [{ code: "KAUS", note: "Austin Bergstrom, with private terminals on the field, about 15 minutes from downtown." }],
    blurb: "Austin draws technology, music and sport, and demand spikes around major festivals and race weekends. Book early for those dates; parking and ramp space fill quickly.",
    season: "Demand peaks in March and October event weeks.",
    keywords: ["private jet charter Austin", "Austin private jet", "private jet Austin Texas", "Austin jet charter"],
  },
  {
    slug: "san-antonio", name: "San Antonio", area: "Texas", region: "Texas",
    airports: [{ code: "KSAT", note: "San Antonio International, with private terminals and a short drive to downtown and the Pearl." }],
    blurb: "San Antonio is a short hop from Dallas and Houston and a convenient gateway to the Hill Country. Light jets cover most Texas trips from here in under an hour.",
    keywords: ["private jet charter San Antonio", "San Antonio private jet", "private jet San Antonio Texas"],
  },
  // Northeast
  {
    slug: "new-york", name: "New York", area: "New York", region: "Northeast",
    airports: [
      { code: "KTEB", note: "Teterboro, about 12 miles from Midtown. No airline service, built for business aviation." },
      { code: "KHPN", note: "Westchester County, White Plains, for Greenwich, Westchester and Connecticut." },
      { code: "KJFK", note: "JFK, used for long range international departures." },
    ],
    blurb: "New York is the busiest private aviation market in the country. Teterboro handles most executive flights and sits closer to Manhattan than any airline airport. Westchester suits travelers north of the city.",
    season: "Holiday weeks and summer Fridays fill early.",
    keywords: ["private jet charter New York", "Teterboro private jet charter", "private jet NYC", "Westchester private jet", "private jet charter Teterboro"],
  },
  {
    slug: "boston", name: "Boston", area: "Massachusetts", region: "Northeast",
    airports: [
      { code: "KBED", note: "Hanscom Field, Bedford, about 20 miles northwest of downtown and the usual executive choice." },
      { code: "KBOS", note: "Logan, minutes from downtown, with limited private parking." },
    ],
    blurb: "Boston's private flights run mostly through Hanscom, which avoids Logan's airline traffic. It is a natural base for trips to Nantucket, Martha's Vineyard and New York.",
    keywords: ["private jet charter Boston", "Hanscom private jet", "Boston private jet", "Bedford private jet charter"],
  },
  {
    slug: "washington-dc", name: "Washington, D.C.", area: "District of Columbia", region: "Northeast",
    airports: [{ code: "KIAD", note: "Dulles, in Northern Virginia, with private terminals and room for every class." }],
    blurb: "Government, law and defense drive steady demand to Washington. Security rules around the capital are strict, so passenger details are needed in good time before departure.",
    keywords: ["private jet charter Washington DC", "Dulles private jet", "private jet DC", "Washington private jet charter"],
  },
  // Florida
  {
    slug: "miami", name: "Miami", area: "Florida", region: "Florida",
    airports: [
      { code: "KOPF", note: "Miami Opa locka Executive, north of the city, the main business aviation airport." },
      { code: "KMIA", note: "Miami International, for larger aircraft and connections." },
    ],
    blurb: "Miami is both a destination and the gateway to the Caribbean and Latin America. Opa locka keeps executive flights away from airline congestion. Winter brings the heaviest demand of the year.",
    season: "Peak season runs December through April, and Art Basel week fills early.",
    keywords: ["private jet charter Miami", "Opa locka private jet", "private jet Miami Florida", "Miami jet charter"],
  },
  {
    slug: "fort-lauderdale", name: "Fort Lauderdale", area: "Florida", region: "Florida",
    airports: [
      { code: "KFXE", note: "Fort Lauderdale Executive, a dedicated general aviation airport north of downtown." },
      { code: "KFLL", note: "Fort Lauderdale Hollywood, for larger aircraft." },
    ],
    blurb: "Fort Lauderdale Executive is one of the busiest business aviation airports in Florida and a quiet alternative to Miami. It suits Boca Raton, Las Olas and the yacht marinas.",
    keywords: ["private jet charter Fort Lauderdale", "Fort Lauderdale Executive private jet", "private jet Fort Lauderdale"],
  },
  {
    slug: "palm-beach", name: "Palm Beach", area: "Florida", region: "Florida",
    airports: [{ code: "KPBI", note: "Palm Beach International, minutes from Palm Beach island and downtown West Palm." }],
    blurb: "Palm Beach is the winter home of much of New York finance, and the Teterboro to Palm Beach corridor is among the busiest private routes in the country. Book holiday weeks well ahead.",
    season: "Demand peaks from Thanksgiving through Easter.",
    keywords: ["private jet charter Palm Beach", "private jet to Palm Beach", "West Palm Beach private jet", "PBI private jet"],
  },
  {
    slug: "naples", name: "Naples", area: "Florida", region: "Florida",
    airports: [{ code: "KAPF", note: "Naples Airport, close to Old Naples and Port Royal." }],
    blurb: "Naples is a Gulf Coast winter favorite with its own airport close to town. Light and midsize jets suit the runway and most trips from the Northeast and Midwest.",
    season: "Peak season runs January through April.",
    keywords: ["private jet charter Naples", "private jet to Naples Florida", "Naples FL private jet"],
  },
  {
    slug: "orlando", name: "Orlando", area: "Florida", region: "Florida",
    airports: [{ code: "KMCO", note: "Orlando International, with private terminals and room for every class." }],
    blurb: "Orlando serves family travel, conventions and Central Florida business. Private terminals keep arrivals quick, even on the busiest holiday weeks.",
    keywords: ["private jet charter Orlando", "Orlando private jet", "private jet to Orlando"],
  },
  // Southeast
  {
    slug: "atlanta", name: "Atlanta", area: "Georgia", region: "Southeast",
    airports: [
      { code: "KPDK", note: "DeKalb Peachtree, near Buckhead and the Perimeter, the executive choice." },
      { code: "KATL", note: "Hartsfield Jackson, the airline hub, rarely the best choice for a private flight." },
    ],
    blurb: "Peachtree DeKalb keeps executives clear of the world's busiest airline airport and minutes from Buckhead. Atlanta is a strong base for trips across the Southeast and to the Northeast.",
    keywords: ["private jet charter Atlanta", "Peachtree DeKalb private jet", "PDK private jet", "Atlanta private jet"],
  },
  {
    slug: "nashville", name: "Nashville", area: "Tennessee", region: "Southeast",
    airports: [{ code: "KBNA", note: "Nashville International, with private terminals about 15 minutes from downtown." }],
    blurb: "Music, health care and events keep Nashville in steady demand. Major event weekends fill ramp space early, so book ahead.",
    keywords: ["private jet charter Nashville", "Nashville private jet", "private jet to Nashville"],
  },
  {
    slug: "new-orleans", name: "New Orleans", area: "Louisiana", region: "Southeast",
    airports: [{ code: "KMSY", note: "Louis Armstrong International, about 25 minutes from the French Quarter." }],
    blurb: "New Orleans demand rises sharply around Mardi Gras, Jazz Fest and major games. Plan those dates early, as parking and fuel slots fill.",
    season: "Mardi Gras and Jazz Fest are the peak weeks.",
    keywords: ["private jet charter New Orleans", "New Orleans private jet", "private jet to New Orleans"],
  },
  // Midwest
  {
    slug: "chicago", name: "Chicago", area: "Illinois", region: "Midwest",
    airports: [
      { code: "KMDW", note: "Midway, the closest to the Loop." },
      { code: "KPWK", note: "Chicago Executive, Wheeling, for the North Shore suburbs." },
      { code: "KORD", note: "O'Hare, used for larger aircraft and international trips." },
    ],
    blurb: "Chicago's private flights split between Midway for downtown and Chicago Executive for the North Shore. Winter weather means de-icing is common, and the operator adds it to the quote when needed.",
    season: "De-icing is common December through March.",
    keywords: ["private jet charter Chicago", "Midway private jet", "Chicago Executive private jet", "private jet Chicago"],
  },
  // Mountain West
  {
    slug: "denver", name: "Denver", area: "Colorado", region: "Mountain West",
    airports: [
      { code: "KAPA", note: "Centennial, south of the city near the Denver Tech Center." },
      { code: "KDEN", note: "Denver International, for larger aircraft." },
    ],
    blurb: "Centennial is one of the busiest general aviation airports in the country and the usual stop before the mountain resorts. Centennial sits at about 5,900 feet, which the operator accounts for on hot summer days.",
    keywords: ["private jet charter Denver", "Centennial private jet", "private jet Denver Colorado"],
  },
  {
    slug: "aspen", name: "Aspen", area: "Colorado", region: "Mountain West",
    airports: [{ code: "KASE", note: "Aspen Pitkin County, about 3 miles from town." }],
    blurb: "Aspen sits at about 7,800 feet in a narrow valley. Altitude, terrain and winter weather limit which jets can land and how much they can carry, so the operator plans each flight for performance. Some larger cabins cannot use the airport at all.",
    season: "Peak weeks are Christmas, New Year, Presidents' Day and July.",
    keywords: ["private jet charter Aspen", "private jet to Aspen", "Aspen private jet cost", "fly private to Aspen"],
  },
  {
    slug: "vail", name: "Vail", area: "Colorado", region: "Mountain West",
    airports: [{ code: "KEGE", note: "Eagle County Regional, about 35 miles west of Vail and close to Beaver Creek." }],
    blurb: "Eagle County serves Vail and Beaver Creek with a longer runway than Aspen, so more aircraft types can use it, including large cabin jets. Winter weekends are the busiest days.",
    season: "Ski season runs from Thanksgiving to April.",
    keywords: ["private jet charter Vail", "Eagle County private jet", "private jet to Vail", "Beaver Creek private jet"],
  },
  {
    slug: "jackson-hole", name: "Jackson Hole", area: "Wyoming", region: "Mountain West",
    airports: [{ code: "KJAC", note: "Jackson Hole Airport, inside Grand Teton National Park." }],
    blurb: "Jackson Hole is a ski and summer destination with an airport inside a national park. Noise and altitude rules apply, and the operator confirms performance for every departure.",
    season: "Peak in winter ski season and July to August.",
    keywords: ["private jet charter Jackson Hole", "private jet to Jackson Hole", "Jackson Wyoming private jet"],
  },
  {
    slug: "sun-valley", name: "Sun Valley", area: "Idaho", region: "Mountain West",
    airports: [{ code: "KSUN", note: "Friedman Memorial, Hailey, about 15 miles south of Sun Valley." }],
    blurb: "Friedman Memorial is small and high, at about 5,300 feet, and closes more often than most in winter weather. The operator plans a backup airport for every flight.",
    keywords: ["private jet charter Sun Valley", "private jet to Sun Valley", "Hailey Idaho private jet"],
  },
  {
    slug: "scottsdale", name: "Scottsdale", area: "Arizona", region: "Mountain West",
    airports: [
      { code: "KSDL", note: "Scottsdale Airport, in north Scottsdale, close to the resorts." },
      { code: "KPHX", note: "Phoenix Sky Harbor, for larger aircraft." },
    ],
    blurb: "Scottsdale draws golf, spring training and the winter season. Major event weeks bring some of the heaviest private traffic of the year.",
    season: "Peak from January through March.",
    keywords: ["private jet charter Scottsdale", "Scottsdale private jet", "private jet Phoenix", "private jet to Scottsdale"],
  },
  {
    slug: "las-vegas", name: "Las Vegas", area: "Nevada", region: "Mountain West",
    airports: [{ code: "KLAS", note: "Harry Reid International, with private terminals minutes from the Strip." }],
    blurb: "Las Vegas private traffic follows conventions, fights and major events. On the biggest weekends, parking can sell out, so confirm early.",
    keywords: ["private jet charter Las Vegas", "Las Vegas private jet", "private jet to Vegas"],
  },
  // West Coast
  {
    slug: "los-angeles", name: "Los Angeles", area: "California", region: "West Coast",
    airports: [
      { code: "KVNY", note: "Van Nuys, in the San Fernando Valley, one of the busiest business aviation airports in the world." },
      { code: "KSMO", note: "Santa Monica, closest to the Westside, with a short runway for smaller jets only." },
      { code: "KLAX", note: "LAX, for long range international departures." },
    ],
    blurb: "Van Nuys handles most of Los Angeles private aviation and serves Beverly Hills, Bel Air and the Westside. Entertainment, real estate and investment travel keep demand steady all year.",
    keywords: ["private jet charter Los Angeles", "Van Nuys private jet", "private jet LA", "private jet charter Van Nuys"],
  },
  {
    slug: "orange-county", name: "Orange County", area: "California", region: "West Coast",
    airports: [{ code: "KSNA", note: "John Wayne, close to Newport Beach and Irvine, with strict noise rules." }],
    blurb: "John Wayne serves Newport Beach, Irvine and Laguna. Its noise rules are among the strictest in the country and limit departure times, which the operator builds into the schedule.",
    keywords: ["private jet charter Orange County", "John Wayne private jet", "private jet Newport Beach"],
  },
  {
    slug: "san-francisco", name: "San Francisco Bay Area", area: "California", region: "West Coast",
    airports: [
      { code: "KSJC", note: "San Jose, in Silicon Valley, with private terminals." },
      { code: "KSFO", note: "San Francisco International, closest to the city, with limited private parking." },
    ],
    blurb: "Technology and venture capital make the Bay Area a steady private market. San Jose is the easier choice for Silicon Valley, while San Francisco suits the city.",
    keywords: ["private jet charter San Francisco", "San Jose private jet", "private jet Bay Area", "Silicon Valley private jet"],
  },
  {
    slug: "lake-tahoe", name: "Lake Tahoe", area: "California", region: "West Coast",
    airports: [{ code: "KTRK", note: "Truckee Tahoe, about 15 minutes from Northstar and the North Shore." }],
    blurb: "Truckee Tahoe serves the North Shore at about 5,900 feet. Winter storms and altitude shape every flight plan, so the operator confirms a backup airport.",
    season: "Ski season and summer are the peaks.",
    keywords: ["private jet charter Lake Tahoe", "Truckee private jet", "private jet to Tahoe"],
  },
  {
    slug: "seattle", name: "Seattle", area: "Washington", region: "West Coast",
    airports: [
      { code: "KBFI", note: "Boeing Field, a few miles south of downtown." },
      { code: "KSEA", note: "Seattle Tacoma International, for larger aircraft." },
    ],
    blurb: "Boeing Field puts private travelers minutes from downtown Seattle and the waterfront. Technology and Pacific trade drive demand year round.",
    keywords: ["private jet charter Seattle", "Boeing Field private jet", "private jet Seattle"],
  },
  // International
  {
    slug: "cancun", name: "Cancun", area: "Mexico", region: "International",
    airports: [{ code: "MMUN", note: "Cancun International, with a private terminal and customs on site." }],
    blurb: "Cancun is a short international trip from Texas and the Southeast and the gateway to Tulum and the Riviera Maya. Passports, customs and Mexican entry rules apply to every passenger.",
    keywords: ["private jet charter Cancun", "private jet to Cancun", "Dallas to Cancun private jet"],
  },
  {
    slug: "cabo-san-lucas", name: "Cabo San Lucas", area: "Mexico", region: "International",
    airports: [{ code: "MMSD", note: "Los Cabos International, between San Jose del Cabo and Cabo San Lucas." }],
    blurb: "Los Cabos is one of the most popular international private destinations from Texas and California. Holiday weeks fill early, and every passenger needs a passport.",
    season: "Peak from Thanksgiving through spring break.",
    keywords: ["private jet charter Cabo", "private jet to Cabo San Lucas", "Dallas to Cabo private jet", "Los Cabos private jet"],
  },
  {
    slug: "nassau", name: "Nassau", area: "The Bahamas", region: "International",
    airports: [{ code: "MYNN", note: "Lynden Pindling International, with private terminals and Bahamas customs." }],
    blurb: "Nassau is under an hour from South Florida and a common first stop for the Out Islands. Bahamas entry rules apply, and the operator files the paperwork with your passenger details.",
    keywords: ["private jet charter Nassau", "private jet to Bahamas", "Miami to Nassau private jet"],
  },
  {
    slug: "st-maarten", name: "St. Maarten", area: "Caribbean", region: "International",
    airports: [{ code: "TNCM", note: "Princess Juliana International, gateway to St. Barths and Anguilla." }],
    blurb: "St. Maarten is the jet gateway to St. Barths, whose short runway takes only small turboprops. Most travelers fly a jet to St. Maarten and connect for the final hop.",
    season: "Peak from Christmas through April.",
    keywords: ["private jet charter St Maarten", "private jet to St Barths", "private jet Caribbean"],
  },
  {
    slug: "london", name: "London", area: "United Kingdom", region: "International",
    airports: [{ code: "EGGW", note: "Luton, about 30 miles north of central London, a major business aviation airport." }],
    blurb: "London is the most common transatlantic private destination. Heavy and ultra long range jets fly it nonstop from the East Coast; from Texas, an ultra long range cabin is the nonstop choice.",
    keywords: ["private jet charter London", "private jet to London", "New York to London private jet", "transatlantic private jet"],
  },
  {
    slug: "paris", name: "Paris", area: "France", region: "International",
    airports: [{ code: "LFPB", note: "Le Bourget, about 7 miles north of central Paris, Europe's leading business aviation airport." }],
    blurb: "Le Bourget is built for business aviation and sits close to central Paris. Fashion weeks and major summits fill parking early.",
    keywords: ["private jet charter Paris", "Le Bourget private jet", "private jet to Paris"],
  },
  {
    slug: "nice", name: "Nice", area: "France", region: "International",
    airports: [{ code: "LFMN", note: "Nice Cote d'Azur, the gateway to Monaco, Cannes and Saint Tropez." }],
    blurb: "Nice serves the French Riviera and Monaco, and summer demand peaks around the Grand Prix and the Cannes festival. Helicopter transfers to Monaco take minutes.",
    season: "May through September.",
    keywords: ["private jet charter Nice", "private jet to Monaco", "private jet French Riviera"],
  },
];

export function getCity(slug: string) {
  return cities.find((c) => c.slug === slug);
}

/** The city page for an airport code, if one lists it. */
export function cityForAirport(code: string) {
  return cities.find((c) => c.airports.some((a) => a.code === code));
}
