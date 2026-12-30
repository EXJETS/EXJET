import { describe, expect, it } from "vitest";
import { getDb, q } from "@/lib/db";
import { liveOneWays, liveOneWay, oneWayWindow } from "@/lib/one-ways";

describe("confirmed one ways", () => {
  it("shows only live flights whose window has not passed, never the operator", async () => {
    await getDb();
    const ins = (ref: string, offset: number, status = "live", win = 1) => q(
      `insert into one_ways (ref, from_icao, from_city, to_icao, to_city, depart_date, window_days, maker, type, category, seats, price_cents, operator_name, status)
       values ($1,'KDAL','Dallas','KASE','Aspen', (now() at time zone 'America/Chicago')::date + $2::int, $4, 'Bombardier','Challenger 350','super-midsize',9, 1850000,'Desk Only Air', $3)`,
      [ref, offset, status, win]);
    await ins("OW-AAAAAA", 2);
    await ins("OW-BBBBBB", -3);
    await ins("OW-CCCCCC", 3, "hidden");
    await ins("OW-DDDDDD", -1, "live", 3);
    const live = await liveOneWays();
    expect(live.map((l) => l.ref).sort()).toEqual(["OW-AAAAAA", "OW-DDDDDD"]);
    expect(Object.keys(live[0])).not.toContain("operator_name");
    expect(await liveOneWay("OW-CCCCCC")).toBeNull();
    expect(await liveOneWay("not a ref")).toBeNull();
    expect(Number((await liveOneWay("OW-AAAAAA"))?.price_cents)).toBe(1850000);
    expect(oneWayWindow({ depart_date: "2027-01-30", window_days: 3 })).toBe("Jan 30 to Feb 1");
  });
});
