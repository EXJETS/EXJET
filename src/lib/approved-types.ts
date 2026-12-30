/**
 * EXJET approved aircraft types (user, Dec 21 2026). Only these types show on the site:
 * Challenger 300 350 3500 604 605 650 850; Gulfstream G200 280 350 GIV IVSP G400 450 V 500 550 600 650 650ER 700 800;
 * Citation Excel XL XLS XLS+ X Sovereign Sovereign+ Latitude Longitude, and the CJ2, CJ3, CJ4 family;
 * all Globals; Falcon 2000 family, 900 family, 6X 7X 8X; Embraer Legacy family, Praetor family, Lineage,
 * Phenom 300 family; Hawker 750, 800 850 900 family and 1000; BBJ; ACJ; Learjet 40, 45, 60, 70 and 75 family; Pilatus PC-24.
 */
const APPROVED: RegExp[] = [
  /^(bombardier )?challenger (300|350|3500|604|605|650|850)$/i,
  /^(gulfstream )?g-?(200|280|350|iv|iv-?sp|400|450|v|500|550|600|650|650er|700|800)$/i,
  /^(cessna )?citation (excel|xl|xls\+?|x|sovereign\+?|latitude|longitude|cj[234]\+?( gen ?2)?)$/i,
  /^(bombardier )?global( (express( xrs)?|xrs|5000|5500|6000|6500|7500|8000))?$/i,
  /^(dassault )?falcon (2000[a-z]*|900[a-z]*|6x|7x|8x)$/i,
  /^(embraer )?(legacy \d{3}[a-z]*|praetor \d{3}[a-z]*|lineage( 1000[a-z]*)?|phenom 300[a-z]*)$/i,
  /^(hawker|raytheon hawker|beechcraft hawker) ?(750|800|850|900|1000)[a-z]*$/i,
  /^(boeing business jet[a-z0-9 ]*|bbj[0-9]*)$/i,
  /^(airbus )?acj[0-9a-z]*$/i,
  /^(bombardier )?lear(jet)? ?(40|45|60|70|75)( ?(xr|liberty))?$/i,
  /^(pilatus )?pc-? ?24$/i,
];

/** True when a type name is on EXJET's approved list. */
export function isApprovedType(name: string): boolean {
  const s = name.trim().replace(/\s+EASy$/i, "").replace(/\s+/g, " ");
  return APPROVED.some((re) => re.test(s));
}
