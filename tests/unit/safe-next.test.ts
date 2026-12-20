import { describe, expect, it } from "vitest";
import { safeNext } from "../../src/lib/safe-next";
import { usToday } from "../../src/lib/today";

describe("safeNext", () => {
  it("keeps same site paths", () => {
    expect(safeNext("/book?resume=1")).toBe("/book?resume=1");
    expect(safeNext("/trips/ABC#checkin")).toBe("/trips/ABC#checkin");
  });
  it("rejects anything that could leave the site", () => {
    for (const bad of ["//evil.com", "/\\evil.com", "/\t/evil.com", "/\n/evil.com", "https://evil.com", "evil.com", "", null, 5]) {
      expect(safeNext(bad, "/account")).toBe("/account");
    }
  });
});

describe("usToday", () => {
  it("still reads the US date late in the Central evening", () => {
    // 8:30 PM Central on Dec 20 is already Dec 21 in UTC.
    expect(usToday(new Date("2026-12-21T02:30:00Z"))).toBe("2026-12-20");
  });
});
