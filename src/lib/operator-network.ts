/**
 * Operator network figures (Dec 21 2026). User asked for "526 global vetted operators 3,967 jets",
 * then "Ok do what's needed": 11 of 526 ARGUS entries are Under Review and 3,967 jets are U.S. certificates
 * including 815 jets of Under Review operators, so the site uses the rated figures only.
 * Source: ARGUS Operator Registry matched to FAA Part 135 certificates, Dec 21 2026 (515 = 526 - 11; 3,152 = 3,967 - 815).
 */
export const OPERATOR_NETWORK = { rated: 515, ratedLabel: "515", usJetsLabel: "3,100+", asOf: "December 2026" } as const;
export const NETWORK_SHORT = "515 ARGUS rated operators worldwide";
export const NETWORK_LINE = "EXJET sources charter from ARGUS rated operators: 515 worldwide, flying 3,100+ jets in the U.S. alone.";
export const NETWORK_FINE = `Operators: rated Gold or higher in the ARGUS Operator Registry, ${OPERATOR_NETWORK.asOf}; operators under ARGUS review are not counted. Jets: aircraft on the FAA Part 135 certificates of those operators in the U.S. EXJET does not own or operate these aircraft; every flight is operated by the operator named on your quote, and not every operator quotes every trip. ARGUS is a trademark of its owner; EXJET is not affiliated with or endorsed by ARGUS.`;
