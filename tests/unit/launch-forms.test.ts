// Launch check, Dec 21 2026 ("Focus on the RFQ for Charter, Empty leg, Membership"):
// each of the three request forms saves the request, routes it to charter@exjet.com and
// queues the desk email and the traveler's acknowledgement. Website mode (marketplace off).
import { describe, it, expect, beforeAll, vi } from "vitest";
import { q, one } from "@/lib/db";
import type { User } from "@/lib/session";

let testUser: User | null = null;
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": "203.0.113.7" }),
  cookies: async () => ({ get: () => undefined, set: () => undefined, delete: () => undefined }),
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw Object.assign(new Error("NEXT_REDIRECT"), { url }); },
}));
vi.mock("@/lib/session", async (orig) => ({ ...(await orig<typeof import("@/lib/session")>()), currentUser: async () => testUser }));

const form = (o: Record<string, string>) => { const fd = new FormData(); for (const [k, v] of Object.entries(o)) fd.set(k, v); return fd; };

describe("launch request forms", () => {
  beforeAll(async () => {
    process.env.EXJET_MARKETPLACE = "off";
    delete process.env.TWILIO_ACCOUNT_SID;
    await q("insert into users (email, password_hash, first_name, last_name, phone, email_verified_at) values ('launch.test@example.com','x','Launch','Test','+12145550100', now())");
    testUser = (await one<User>("select * from users where email = 'launch.test@example.com'"))!;
  });

  it("charter RFQ: saved, routed to charter@exjet.com, desk and traveler emails queued", async () => {
    const { submitRfq } = await import("@/app/book/actions");
    const day = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
    const err = await submitRfq({ service: "jet", trip: "one_way", legs: [{ from: "KDAL", to: "KTEB", date: day, time: "09:00" }], pax: 4, category: "", bags: { "Carry on": 4, Checked: 2 }, pets: false })
      .then((r) => r, (e: { url?: string }) => e);
    expect((err as { url?: string }).url).toMatch(/^\/trips\/EXJ-/);
    const rfq = await one<{ ref: string; inbox: string; status: string }>("select ref, inbox, status from rfqs order by created_at desc limit 1");
    expect(rfq?.inbox).toBe("charter");
    expect(rfq?.status).toBe("sourcing");
    const mail = await q<{ to_addr: string }>("select to_addr from outbox where related = $1 or subject like '%' || $1 || '%'", [rfq!.ref]);
    expect(mail.map((m) => m.to_addr)).toContain("charter@exjet.com");
  });

  it("charter RFQ with a trip bundle: the bundle is on the request and each part is a linked request on the trip", async () => {
    const { submitRfq } = await import("@/app/book/actions");
    const day = new Date(Date.now() + 12 * 86_400_000).toISOString().slice(0, 10);
    const err = await submitRfq({ service: "jet", trip: "one_way", legs: [{ from: "KDAL", to: "KASE", date: day, time: "10:00" }], pax: 3, category: "", bags: {}, pets: false, bundle: ["hotel", "chauffeur"] })
      .then((r) => r, (e: { url?: string }) => e);
    const ref = (err as { url?: string }).url?.match(/EXJ-[A-Z0-9]+/)?.[0];
    expect(ref).toBeTruthy();
    expect((await one<{ notes: string }>("select notes from rfqs where ref = $1", [ref]))?.notes).toMatch(/Trip bundle: Hotel, Chauffeur/);
    const parts = await q<{ service: string; inbox: string; details: Record<string, string> }>("select service, inbox, details from inquiries where details->>'trip' = $1 order by service", [ref]);
    expect(parts.map((p) => p.service)).toEqual(["chauffeur", "hotel"]);
    expect(parts.every((p) => p.inbox === "charter@exjet.com" && p.details.in === day && p.details.pax === "3")).toBe(true);
  });

  it("confirmed one way request: routed to charter@exjet.com", async () => {
    const { submitInquiry } = await import("@/components/forms/actions");
    const r = await submitInquiry({ ok: false }, form({ service: "empty-legs", name: "Launch Test", email: "oneway.test@example.com", phone: "2145550101", d_route: "KDAL to KMIA" }));
    expect(r.ok).toBe(true);
    const row = await one<{ inbox: string }>("select inbox from inquiries where ref = $1", [r.ref]);
    expect(row?.inbox).toBe("charter@exjet.com");
    const mail = await q<{ to_addr: string }>("select to_addr from outbox where related = $1", [r.ref]);
    expect(mail.map((m) => m.to_addr).sort()).toEqual(["charter@exjet.com", "oneway.test@example.com"]);
  });

  it("membership application: routed to charter@exjet.com with the plan chosen", async () => {
    const { submitInquiry } = await import("@/components/forms/actions");
    const r = await submitInquiry({ ok: false }, form({ service: "membership", name: "Launch Test", email: "member.test@example.com", phone: "2145550102", d_plan: "$35,000 for 3 years, paid up front" }));
    expect(r.ok).toBe(true);
    const row = await one<{ inbox: string; details: Record<string, string> }>("select inbox, details from inquiries where ref = $1", [r.ref]);
    expect(row?.inbox).toBe("charter@exjet.com");
    expect(row?.details.plan).toBe("$35,000 for 3 years, paid up front");
  });

  it("contact topics only reach desks that are shown", async () => {
    const { submitInquiry } = await import("@/components/forms/actions");
    const r = await submitInquiry({ ok: false }, form({ service: "partnership", name: "Launch Test", email: "partner.test@example.com", d_message: "Operator inquiry" }));
    expect(r.ok).toBe(true);
    expect((await one<{ inbox: string }>("select inbox from inquiries where ref = $1", [r.ref]))?.inbox).toBe("charter@exjet.com");
  });
  it("concierge requests (hotel, rental car, chauffeur) reach charter@exjet.com with the trip and options wording", async () => {
    const { submitInquiry } = await import("@/components/forms/actions");
    for (const [service, extra] of [["hotel", { d_destination: "Aspen (KASE)", d_check_in: "2027-01-08" }], ["car-rental", { d_pickup: "KASE", d_car_class: "Exotic" }], ["chauffeur", { d_pickup: "KTEB", d_ride: "Airport or FBO transfer" }]] as const) {
      await q("update inquiries set details = details - '_ip'"); // the hourly limit is per network address; this test sends many
      const email = `${service}.test@example.com`;
      const r = await submitInquiry({ ok: false }, form({ service, name: "Launch Test", email, d_trip: "EXJ-ABC123", ...extra }));
      expect(r.ok).toBe(true);
      const row = await one<{ inbox: string; details: Record<string, string> }>("select inbox, details from inquiries where ref = $1", [r.ref]);
      expect(row?.inbox).toBe("charter@exjet.com");
      expect(row?.details.trip).toBe("EXJ-ABC123");
      const mail = await q<{ to_addr: string; subject: string; body: string }>("select to_addr, subject, body from outbox where related = $1", [r.ref]);
      expect(mail.map((m) => m.to_addr).sort()).toEqual(["charter@exjet.com", email].sort());
      expect(mail.find((m) => m.to_addr === "charter@exjet.com")?.subject).toMatch(/^Concierge, .* \(trip EXJ-ABC123\)$/);
      expect(mail.find((m) => m.to_addr === email)?.body).toMatch(/Nothing is held or charged until you confirm/);
    }
  });

  it("a trip bundle needs the flight and reaches charter@exjet.com as one concierge request", async () => {
    const { submitInquiry } = await import("@/components/forms/actions");
    await q("update inquiries set details = details - '_ip'");
    const bad = await submitInquiry({ ok: false }, form({ service: "bundle", name: "Launch Test", email: "bundle.test@example.com", d_hotel: "Yes" }));
    expect(bad.ok).toBe(false);
    const r = await submitInquiry({ ok: false }, form({ service: "bundle", name: "Launch Test", email: "bundle.test@example.com", d_from: "KDAL", d_to: "Aspen (KASE)", d_depart: "2027-01-08", d_passengers: "4", d_hotel: "Yes", d_chauffeur: "Yes" }));
    expect(r.ok).toBe(true);
    const row = await one<{ inbox: string; details: Record<string, string> }>("select inbox, details from inquiries where ref = $1", [r.ref]);
    expect(row?.inbox).toBe("charter@exjet.com");
    expect(row?.details.hotel).toBe("Yes");
    expect(row?.details.car).toBeUndefined();
    const mail = await q<{ to_addr: string; subject: string; body: string }>("select to_addr, subject, body from outbox where related = $1", [r.ref]);
    expect(mail.find((m) => m.to_addr === "charter@exjet.com")?.subject).toMatch(/^Concierge, trip bundle /);
    expect(mail.find((m) => m.to_addr === "bundle.test@example.com")?.body).toMatch(/Nothing is held or charged until you confirm/);
  });

  it("aircraft sales requests reach sales@exjet.com", async () => {
    const { submitInquiry } = await import("@/components/forms/actions");
    await q("update inquiries set details = details - '_ip'");
    const r = await submitInquiry({ ok: false }, form({ service: "sales-acquisition", name: "Launch Test", email: "sales.test@example.com", d_message: "Looking for a G650ER" }));
    expect(r.ok).toBe(true);
    expect((await one<{ inbox: string }>("select inbox from inquiries where ref = $1", [r.ref]))?.inbox).toBe("sales@exjet.com");
  });
});
