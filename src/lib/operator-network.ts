/**
 * Operator network figures (Dec 21 2026). Recount restricted to EXJET approved types:
 * 285 ARGUS rated operators fly 2,626 approved jets on U.S. FAA Part 135 certificates
 * (290 and 3,392 when operators under ARGUS review are included; the site uses the rated figures only).
 * Source: ARGUS Operator Registry matched to FAA Part 135 certificates, Dec 21 2026.
 */
export const OPERATOR_NETWORK = { rated: 285, ratedLabel: "285", usJetsLabel: "2,600+", asOf: "December 2026" } as const;
export const NETWORK_SHORT = "285 ARGUS rated operators";
export const NETWORK_LINE = "EXJET sources charter from 285 ARGUS rated U.S. operators flying 2,600+ jets of EXJET approved types.";
export const NETWORK_FINE = `Operators: U.S. Part 135 operators rated Gold or higher in the ARGUS Operator Registry, ${OPERATOR_NETWORK.asOf}; operators under ARGUS review are not counted. Jets: aircraft of EXJET approved types on those operators' FAA Part 135 certificates. EXJET does not own or operate these aircraft; every flight is operated by the operator named on your quote, and not every operator quotes every trip. ARGUS is a trademark of its owner; EXJET is not affiliated with or endorsed by ARGUS.`;
