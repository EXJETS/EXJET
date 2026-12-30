// "Today" for date pickers and date strips. Computed in the earliest US time zone
// (Hawaii), so the same value renders on the server and in the browser and a
// traveler anywhere in the US can still pick their own today after 6 PM Central,
// when the UTC date has already rolled over.
export function usToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Pacific/Honolulu", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
