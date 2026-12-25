// EXJET's own aircraft sales, as stated by EXJET (Dec 13 2026).
// Sold specs: EXJET's last public listing of N74KM (Sandhills listing 252345811,
// read Dec 13 2026 on aircraft.com, which mirrors Controller), plus the FAA registry.
// Nothing here is estimated. These are not marketplace listings.

export type SaleRecord = {
  year: number;
  type: string;
  category: "light" | "ultra-long-range";
  tail?: string;
  serial?: string;
  soldUsd?: number;
  specs?: [string, string][];
  equipment?: string[];
};

/** Available to qualified buyers only, details under NDA. */
export const OFF_MARKET: SaleRecord[] = [{ year: 2010, type: "Gulfstream G550", category: "ultra-long-range" }];

/** Closed sales. Specs are as listed at the time of sale. */
export const SOLD: SaleRecord[] = [
  {
    year: 2014,
    type: "Cessna Citation M2",
    category: "light",
    tail: "N74KM",
    serial: "525-0800",
    soldUsd: 3_300_000,
    specs: [
      ["Total time", "2,290.6 hrs"],
      ["Landings", "2,197"],
      ["Engines", "Williams FJ44-1AP, 2,290.6 hrs since new"],
      ["Programs", "TAP Blue, ProParts, ProTech"],
      ["Tracking", "CAMP and CESCOM"],
      ["Avionics", "Garmin G3000, three 14 in displays, GFC 700"],
      ["Cabin", "6 passengers, 4 place club, belted aft lavatory"],
      ["Base", "Fort Worth Spinks (KFWS), Part 91"],
    ],
    equipment: ["ADS-B In and Out", "TCAS II", "TAWS-B", "GWX-70 weather radar", "Synthetic vision", "Aircell ATG-5000 Wi-Fi", "Iridium SATCOM", "Seats re-dyed 2023"],
  },
];
