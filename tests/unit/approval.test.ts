// Account approval: new travelers wait for EXJET operations before they can
// send requests. Only ops and admin decide, and staff are never held.
import { describe, it, expect, beforeAll } from "vitest";
import { ready, actor, expectReject, one } from "./helpers";
import { verificationState, type User } from "@/lib/session";
import { decideAccount, applicants } from "@/lib/mkt/approval";

beforeAll(ready);

const user = (email: string) => one<User>("select * from users where email = $1", [email]) as Promise<User>;

describe("account approval", () => {
  it("holds a verified but unapproved traveler and points them to the status page", async () => {
    const v = verificationState(await user("applicant@example.test"));
    expect(v.email && v.phone).toBe(true);
    expect(v.approval).toBe("pending");
    expect(v.canRequest).toBe(false);
    expect(v.nextStep).toBe("/account/status");
  });

  it("never holds staff and leaves approved travelers free to request", async () => {
    expect(verificationState(await user("ops@example.test")).canRequest).toBe(true);
    expect(verificationState(await user("traveler@example.test")).canRequest).toBe(true);
  });

  it("lists the queue for ops and refuses travelers and finance as deciders", async () => {
    const ops = await actor("ops@example.test");
    const queue = await applicants(ops, "pending");
    expect(queue.some((u) => u.email === "applicant@example.test")).toBe(true);
    const target = queue.find((u) => u.email === "applicant@example.test")!;
    await expectReject(decideAccount(await actor("traveler@example.test"), target.id, "approved", ""), /operations/i);
    await expectReject(decideAccount(await actor("finance@example.test"), target.id, "approved", ""), /operations/i);
  });

  it("will not approve before both codes are confirmed, and needs a reason to decline", async () => {
    const ops = await actor("ops@example.test");
    const riley = await user("newtraveler@example.test");
    await expectReject(decideAccount(ops, riley.id, "approved", ""), /codes/);
    await expectReject(decideAccount(ops, riley.id, "declined", ""), /reason/);
  });

  it("approves a traveler, records who decided and unlocks requests", async () => {
    const ops = await actor("ops@example.test");
    const quinn = await user("applicant@example.test");
    await decideAccount(ops, quinn.id, "approved", "Known client");
    const after = await user("applicant@example.test");
    expect(verificationState(after).canRequest).toBe(true);
    const audit = await one<{ n: number }>("select count(*)::int n from audit_log where action = 'account.approved' and entity_id = $1", [quinn.id]);
    expect(audit?.n).toBe(1);
  });
});
