// Aircraft classification and the marketplace age rule.
//
// The FAA Part 135 list names each aircraft by its make/model/series string
// (for example "CE-560-560XL" or "GA-VI-VI"). It carries no year of
// manufacture. This module turns that string into a manufacturer, a model
// family, a category and the year the model entered production, using an
// EXJET reference table that still needs review by operations.
//
// The age rule itself is configurable data, not code paths: a minimum year of
// manufacture plus a list of model families that are allowed regardless of
// year. Aircraft that fail the rule stay in the database for operations but
// never appear in traveler search and never receive RFQs.

export type AircraftKind = "jet" | "airliner" | "helicopter" | "turboprop_or_piston" | "unmanned" | "unknown";

export type ModelInfo = {
  kind: AircraftKind;
  manufacturer: string;
  model: string;
  category: "light" | "midsize" | "super-midsize" | "heavy" | "ultra-long-range" | "airliner" | "helicopter" | "turboprop_or_piston" | "unmanned" | "unknown";
  /** First year this model left the factory, from the EXJET reference table. Null when unknown or mixed. */
  launchYear: number | null;
  /** Family name used by the exception list, for example "Bombardier Global". */
  family: string | null;
};

type Rule = { re: RegExp; m: Omit<ModelInfo, "kind"> & { kind?: AircraftKind } };

const J = (manufacturer: string, model: string, category: ModelInfo["category"], launchYear: number | null, family: string | null = null) => ({ manufacturer, model, category, launchYear, family });

// Order matters: the first match wins, so more specific patterns come first.
const JET_RULES: Rule[] = [
  // Bombardier Global (exception family)
  { re: /^BD-700-2A12/, m: J("Bombardier", "Global 7500 / 8000", "ultra-long-range", 2018, "Bombardier Global") },
  { re: /^BD-700-1A11/, m: J("Bombardier", "Global 5000 / 5500", "ultra-long-range", 2004, "Bombardier Global") },
  { re: /^BD-700/, m: J("Bombardier", "Global Express / XRS / 6000 / 6500", "ultra-long-range", 1998, "Bombardier Global") },
  { re: /^BD-100/, m: J("Bombardier", "Challenger 300 / 350 / 3500", "super-midsize", 2004) },
  { re: /^CL-?600-?2B19|^CL600 2B19|^CL-600-2C10|^CL-600-2D24|^CL-600-2E25/, m: { ...J("Bombardier", "CRJ regional jet", "airliner", null), kind: "airliner" } },
  { re: /650/, m: J("Bombardier", "Challenger 650", "heavy", 2015) },
  { re: /^CL-?600[- ]2B16.*605|^CL-605/, m: J("Bombardier", "Challenger 605", "heavy", 2006) },
  { re: /^CL-?600[- ]2B16.*604|^CL-604/, m: J("Bombardier", "Challenger 604", "heavy", 1996) },
  { re: /6013R|601-3R/, m: J("Bombardier", "Challenger 601-3R", "heavy", 1987) },
  { re: /^CL-?600[- ]2B16/, m: J("Bombardier", "Challenger 604 / 605 / 650", "heavy", null) },
  { re: /^CL-?60[01]|^CL600 2A12/, m: J("Bombardier", "Challenger 600 / 601", "heavy", 1980) },

  // Gulfstream: GIV and newer are an exception family; GIII and older are out.
  { re: /G-?VII|GVIII|G700|G800|G-?600\b/, m: J("Gulfstream", "G500 / G600 / G700 / G800", "ultra-long-range", 2018, "Gulfstream GIV and newer") },
  { re: /G-?VI|G650|GA-VI/, m: J("Gulfstream", "G650 / G650ER", "ultra-long-range", 2012, "Gulfstream GIV and newer") },
  { re: /^G-?500$/, m: J("Gulfstream", "G500", "ultra-long-range", 2018, "Gulfstream GIV and newer") },
  { re: /G-?V-?SP|GV-SP|G-?550|GA-V-SP/, m: J("Gulfstream", "G550", "ultra-long-range", 2003, "Gulfstream GIV and newer") },
  { re: /^G-?V\b|^GV\b|GA-V-V|^G-V$/, m: J("Gulfstream", "GV", "ultra-long-range", 1997, "Gulfstream GIV and newer") },
  { re: /G-?IV-?X|GA-IV-X|GIV-X|G-?450|G-IV-450/, m: J("Gulfstream", "G450", "heavy", 2005, "Gulfstream GIV and newer") },
  { re: /G-?IV|GIV|GA-IV|G-?400|G-?300\b/, m: J("Gulfstream", "GIV / GIV-SP / G300 / G400", "heavy", 1987, "Gulfstream GIV and newer") },
  { re: /1159|G-?III|GIII|G-?II\b|GII\b|G-?1159/, m: J("Gulfstream", "GII / GIII", "heavy", 1967) },
  { re: /G-?280|GA-280/, m: J("Gulfstream", "G280", "super-midsize", 2012) },
  { re: /G-?200|GA-200|IA-1126/, m: J("Gulfstream", "G200", "super-midsize", 1999) },
  { re: /G-?150|GA-150/, m: J("Gulfstream", "G150", "midsize", 2006) },
  { re: /GA-100|G-?100\b/, m: J("Gulfstream", "G100", "midsize", 2001) },
  { re: /ASTRA-SPX|IA-1125-SPX/, m: J("Gulfstream", "Astra SPX", "midsize", 1995) },
  { re: /IA-1125|ASTRA/, m: J("Israel Aircraft Industries", "Astra", "midsize", 1985) },
  { re: /IA-1124|WESTWIND/, m: J("Israel Aircraft Industries", "Westwind", "midsize", 1979) },

  // Dassault Falcon: every Falcon 900 and 2000 is an exception family.
  { re: /2000|F2TH/, m: J("Dassault", "Falcon 2000 family", "super-midsize", 1995, "Dassault Falcon 2000") },
  { re: /900/, m: J("Dassault", "Falcon 900 family", "heavy", 1986, "Dassault Falcon 900") },
  { re: /FALCON[- ]?8X|AMD-8X/, m: J("Dassault", "Falcon 8X", "ultra-long-range", 2016) },
  { re: /FALCON[- ]?7X|AMD-7X|FALCON 7X/, m: J("Dassault", "Falcon 7X", "ultra-long-range", 2007) },
  { re: /FALCON[- ]?6X|AMD-6X/, m: J("Dassault", "Falcon 6X", "ultra-long-range", 2022) },
  { re: /50EX|50-EX/, m: J("Dassault", "Falcon 50EX", "heavy", 1997) },
  { re: /AMD-50|FALCON[- ]?50|FALCON 50|MYSTERE.*50/, m: J("Dassault", "Falcon 50", "heavy", 1979) },
  { re: /AMD-20|FALCON[- ]?20|MYSTERE.*20|FAN JET FALCON/, m: J("Dassault", "Falcon 20", "midsize", 1965) },
  { re: /AMD-10|FALCON[- ]?10|MYSTERE.*10/, m: J("Dassault", "Falcon 10", "light", 1973) },

  // Cessna / Textron Citation
  { re: /CESSNA-700|CE-700|LONGITUDE/, m: J("Cessna", "Citation Longitude", "super-midsize", 2019) },
  { re: /CE-750|CITATION X/, m: J("Cessna", "Citation X", "super-midsize", 1996) },
  { re: /680A|LATITUDE/, m: J("Cessna", "Citation Latitude", "midsize", 2015) },
  { re: /CE-680|680-680|SOVEREIGN/, m: J("Cessna", "Citation Sovereign", "midsize", 2004) },
  { re: /CE-650|650-650|CITATION VII|CITATION III|CITATION VI/, m: J("Cessna", "Citation III / VI / VII", "midsize", 1983) },
  { re: /ASCEND/, m: J("Cessna", "Citation Ascend", "midsize", 2024) },
  { re: /XLS\+|XLS PLUS|560XLS\+/, m: J("Cessna", "Citation XLS+", "midsize", 2008) },
  { re: /XLS/, m: J("Cessna", "Citation XLS", "midsize", 2004) },
  { re: /560XL|560-XL|EXCEL/, m: J("Cessna", "Citation Excel", "midsize", 1998) },
  { re: /ENCORE\+|ENCORE PLUS/, m: J("Cessna", "Citation Encore+", "light", 2007) },
  { re: /ENCORE/, m: J("Cessna", "Citation Encore", "light", 2000) },
  { re: /ULTRA/, m: J("Cessna", "Citation Ultra", "light", 1994) },
  { re: /CE-5\d\d-560|CE-560|CITATION V/, m: J("Cessna", "Citation V", "light", 1989) },
  { re: /550-?B|BRAVO/, m: J("Cessna", "Citation Bravo", "light", 1997) },
  { re: /CE-5\d\d-?S?550|CE-550|CE-501-551|CE-S550|CITATION II/, m: J("Cessna", "Citation II / S/II", "light", 1978) },
  { re: /525C|CJ4/, m: J("Cessna", "Citation CJ4", "light", 2010) },
  { re: /525B|CJ3/, m: J("Cessna", "Citation CJ3", "light", 2004) },
  { re: /525A|CJ2/, m: J("Cessna", "Citation CJ2", "light", 2000) },
  { re: /CE-525|CITATIONJET|CJ1|M2/, m: J("Cessna", "CitationJet / CJ1 / M2", "light", 1993) },
  { re: /CE-510|MUSTANG/, m: J("Cessna", "Citation Mustang", "light", 2006) },
  { re: /CE-50[01]|CITATION I\b/, m: J("Cessna", "Citation I", "light", 1972) },

  // Embraer business jets (airliners are classified separately below)
  { re: /EMB-135-?BJ|LEGACY 6|LEGACY-6/, m: J("Embraer", "Legacy 600 / 650", "heavy", 2002) },
  { re: /EMB-550|LEGACY 500|PRAETOR 600/, m: J("Embraer", "Legacy 500 / Praetor 600", "super-midsize", 2014) },
  { re: /EMB-545|LEGACY 450|PRAETOR 500/, m: J("Embraer", "Legacy 450 / Praetor 500", "midsize", 2015) },
  { re: /EMB-505|PHENOM 300/, m: J("Embraer", "Phenom 300", "light", 2009) },
  { re: /EMB-500|PHENOM 100/, m: J("Embraer", "Phenom 100", "light", 2008) },
  { re: /EMB-?1[34]5|ERJ-?1[34]5|EMB-1[79]0|ERJ-?1[79]0|ERJ-?175/, m: { ...J("Embraer", "ERJ / E-Jet regional jet", "airliner", null), kind: "airliner" } },

  // Hawker / Raytheon / Beech
  { re: /HAWKER-?4000|HAWKER 4000/, m: J("Hawker", "Hawker 4000", "super-midsize", 2008) },
  { re: /HAWKER-?900XP|900XP/, m: J("Hawker", "Hawker 900XP", "midsize", 2007) },
  { re: /HAWKER-?750/, m: J("Hawker", "Hawker 750", "midsize", 2008) },
  { re: /850XP/, m: J("Hawker", "Hawker 850XP", "midsize", 2006) },
  { re: /800XP|800-XP/, m: J("Hawker", "Hawker 800XP", "midsize", 1995) },
  { re: /125-1000|HAWKER-?1000/, m: J("Hawker", "Hawker 1000", "midsize", 1990) },
  { re: /125-800|HAWKER-?800/, m: J("Hawker", "Hawker 800", "midsize", 1984) },
  { re: /HS-?125|BAE-?125|DH-?125/, m: J("Hawker", "HS-125 / BAe 125 (700 and older)", "midsize", 1964) },
  { re: /RA-390|RAYTHN-390|PREMIER/, m: J("Beechcraft", "Premier I", "light", 2001) },
  { re: /BE-?400|BEECHJET|HAWKER-?400/, m: J("Beechcraft", "Beechjet 400 / Hawker 400XP", "light", 1986) },
  { re: /MU-?300/, m: J("Mitsubishi", "Diamond", "light", 1981) },

  // Learjet
  { re: /LR-45-75|LEARJET 75/, m: J("Learjet", "Learjet 75", "light", 2013) },
  { re: /LR-45-70|LEARJET 70/, m: J("Learjet", "Learjet 70", "light", 2013) },
  { re: /LR-45-40|LR-40|LEARJET 40/, m: J("Learjet", "Learjet 40", "light", 2004) },
  { re: /LR-45|LEARJET 45/, m: J("Learjet", "Learjet 45", "light", 1998) },
  { re: /60XR/, m: J("Learjet", "Learjet 60XR", "midsize", 2007) },
  { re: /LR-60|LEARJET 60/, m: J("Learjet", "Learjet 60", "midsize", 1993) },
  { re: /LR-55|LEARJET 55/, m: J("Learjet", "Learjet 55", "midsize", 1981) },
  { re: /LR-31|LEARJET 31/, m: J("Learjet", "Learjet 31", "light", 1990) },
  { re: /LR-3[56]|LEARJET 3[56]/, m: J("Learjet", "Learjet 35 / 36", "light", 1974) },
  { re: /LR-2[3-9]|LEARJET 2/, m: J("Learjet", "Learjet 20 series", "light", 1964) },

  // Other business jets
  { re: /HA-420|HONDAJET/, m: J("Honda", "HondaJet", "light", 2015) },
  { re: /PC-24/, m: J("Pilatus", "PC-24", "light", 2018) },
  { re: /SF50|VISION JET/, m: J("Cirrus", "Vision Jet", "light", 2016) },
  { re: /EA-500|ECLIPSE/, m: J("Eclipse", "Eclipse 500 / 550", "light", 2006) },
  { re: /SJ30/, m: J("Syberjet", "SJ30", "light", 2005) },
  { re: /PRC-?|N-?265|SABRELINER|NA-265/, m: J("North American", "Sabreliner", "midsize", 1963) },
];

const AIRLINER = /^B-?7[0-9]7|^B7[0-9]7|^BOEING|^A-?3[0-9]{2}|^A3[0-9]{2}|^AIRBUS|^DC-|^MD-8|^MD-9|^MD-1[01]|^DHC-8|^DO-?328|^SAAB|^SF-340|^ATR|^BAE-?146|^AVRO|^L-?188|^L-?1011|^CV-|^FOKKER|^F-?28|^F-?100|^ERJ|^E-?1[79]5|^BAE-?ATP|^J-?41|^BAE-?JETSTREAM|^EMB-120|^BEECH-1900|^B-?1900/;
const HELICOPTER = /^BHT|^BELL|^AS-?3[0-9]{2}|^AS3|^EC-?1[0-9]{2}|^EC1|^ECD|^EC-?225|^MBB|^BK-?117|^AGUSTA|^A-?109|^A-?119|^AW-?1|^LEONARDO|^R-?22|^R-?44|^R-?66|^ROBINSON|^SK-|^S-?76|^S-?92|^HU-?369|^HUGHES|^MD-?369|^MD-?500|^MD-?520|^MD-?530|^MD-?600|^MD-?900|^MD-?902|^MDHS|^MDHI|^VERTOL|^BOEING-VERTOL|^H160|^H-?1[2-9][0-9]|^BO-?105|^ENSTR|^ENSTROM|^SCWZ|^SCHWEIZER|^269|^EH-|^SA-?3[0-9]{2}|^SA3|^SIKORSKY|^KAMAN|^K-?1200|^EUROCOPTER|^AEROSPATIALE|^AIRBUS HELICOPTERS|^UH-|^EXEC|^206|^407|^412|^429|^430|^427|^505/;
const UNMANNED = /^3\.8\.3$|MATTERNET|ZIPLINE|WING|^DJI|DRONE|^M2$|^P2|FLYTREX/;

export function classifyModel(raw: string | null | undefined): ModelInfo {
  const s = String(raw ?? "").trim().toUpperCase();
  const unknown: ModelInfo = { kind: "unknown", manufacturer: "Unknown", model: s || "Unknown", category: "unknown", launchYear: null, family: null };
  if (!s || s === "NONE") return unknown;
  if (UNMANNED.test(s)) return { ...unknown, kind: "unmanned", category: "unmanned", manufacturer: "Unmanned aircraft", model: s };
  if (HELICOPTER.test(s)) return { ...unknown, kind: "helicopter", category: "helicopter", manufacturer: "Helicopter", model: s };
  if (AIRLINER.test(s)) return { ...unknown, kind: "airliner", category: "airliner", manufacturer: "Airliner", model: s };
  for (const r of JET_RULES) {
    if (r.re.test(s)) {
      // Guard the loose Falcon patterns: "2000" and "900" only mean Falcon on Dassault strings.
      if ((r.m.family === "Dassault Falcon 2000" || r.m.family === "Dassault Falcon 900") && !/AMD|DASS|DASALT|FALCON|MYSTERE|F2TH|F900/.test(s)) continue;
      if (r.m.model === "Challenger 650" && !/^CL|CHALLENGER/.test(s)) continue;
      if (r.m.model === "CitationJet / CJ1 / M2" && !/^CE|CITATION|CESSNA/.test(s)) continue;
      return { kind: r.m.kind ?? "jet", ...r.m, model: r.m.model };
    }
  }
  return { ...unknown, kind: "turboprop_or_piston", category: "turboprop_or_piston", manufacturer: "Not a business jet in the EXJET table", model: s };
}

export type EligibilityRule = {
  /** Aircraft built before this year are not eligible, unless their family is an exception. */
  minYear: number;
  /** Families allowed regardless of year. */
  exceptionFamilies: string[];
  /** Families excluded regardless of year. */
  excludedFamilies: string[];
  /** When the year is unknown, use the model's production start year from the EXJET reference table. */
  inferYearFromModelLaunch: boolean;
  /** Only these aircraft kinds can be offered to private jet travelers. */
  kinds: AircraftKind[];
};

// Owner's instruction, Dec 13 2026: "No jets older than 2000 exception to
// globals and no older than GIV for Gulfstream and all Falcon 900 2000 ect".
export const DEFAULT_RULE: EligibilityRule = {
  minYear: 2000,
  exceptionFamilies: ["Bombardier Global", "Gulfstream GIV and newer", "Dassault Falcon 900", "Dassault Falcon 2000"],
  excludedFamilies: [],
  inferYearFromModelLaunch: true,
  kinds: ["jet"],
};

export type Eligibility = { eligible: boolean; reason: string; basis: "exception" | "year" | "model_launch" | "excluded" | "kind" | "year_unknown" };

export function evaluate(info: ModelInfo, year: number | null | undefined, rule: EligibilityRule = DEFAULT_RULE): Eligibility {
  if (!rule.kinds.includes(info.kind)) return { eligible: false, basis: "kind", reason: `Not offered to private jet travelers (${info.kind.replace(/_/g, " ")})` };
  if (info.family && rule.excludedFamilies.includes(info.family)) return { eligible: false, basis: "excluded", reason: `${info.family} is excluded` };
  if (info.family && rule.exceptionFamilies.includes(info.family)) return { eligible: true, basis: "exception", reason: `${info.family} is allowed at any age` };
  if (year != null) {
    return year >= rule.minYear
      ? { eligible: true, basis: "year", reason: `Built ${year}` }
      : { eligible: false, basis: "year", reason: `Built ${year}, before ${rule.minYear}` };
  }
  if (rule.inferYearFromModelLaunch && info.launchYear != null && info.launchYear >= rule.minYear) {
    return { eligible: true, basis: "model_launch", reason: `${info.model} entered production in ${info.launchYear}, so every one was built ${rule.minYear} or later (EXJET reference table, needs review)` };
  }
  return { eligible: false, basis: "year_unknown", reason: info.launchYear != null && info.launchYear < rule.minYear ? `Year unknown and ${info.model} was built from ${info.launchYear}; add the year to include it` : "Year of manufacture unknown" };
}

export function ruleFromJson(v: unknown): EligibilityRule {
  const o = (v && typeof v === "object" ? v : {}) as Partial<EligibilityRule>;
  return {
    minYear: Number.isInteger(o.minYear) ? (o.minYear as number) : DEFAULT_RULE.minYear,
    exceptionFamilies: Array.isArray(o.exceptionFamilies) ? o.exceptionFamilies.map(String) : DEFAULT_RULE.exceptionFamilies,
    excludedFamilies: Array.isArray(o.excludedFamilies) ? o.excludedFamilies.map(String) : DEFAULT_RULE.excludedFamilies,
    inferYearFromModelLaunch: typeof o.inferYearFromModelLaunch === "boolean" ? o.inferYearFromModelLaunch : DEFAULT_RULE.inferYearFromModelLaunch,
    kinds: Array.isArray(o.kinds) ? (o.kinds as AircraftKind[]) : DEFAULT_RULE.kinds,
  };
}
