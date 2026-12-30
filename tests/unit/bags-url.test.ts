import { describe, expect, it } from "vitest";
import { bagsText, encodeBags, parseBags } from "@/lib/bags";
import { parseTrip, tripQuery } from "@/lib/trip";

describe("bags in the search URL", () => {
  it("round trips counts in key order", () => {
    const b = parseBags("2.4.0.1.0");
    expect(b).toEqual({ "Carry on": 2, Checked: 4, "Golf bags": 1 });
    expect(encodeBags(b!)).toBe("2.4.0.1.0");
    expect(bagsText(b)).toBe("2 carry on, 4 checked, 1 golf bag");
  });
  it("keeps No bags as a choice", () => {
    expect(parseBags("none")).toEqual({});
    expect(encodeBags({})).toBe("none");
    expect(bagsText({})).toBe("No bags");
  });
  it("drops junk and carries a valid value through tripQuery", () => {
    expect(parseBags("1.2.x")).toBeNull();
    expect(parseTrip({ bags: "<script>" }).bags).toBe("");
    const t = parseTrip({ trip: "one_way", pax: "4", bags: "1.2.0.0.0", legs: JSON.stringify([{ from: "KDAL", to: "KTEB", date: "2026-12-25" }]) });
    expect(new URLSearchParams(tripQuery(t)).get("bags")).toBe("1.2.0.0.0");
  });
});
