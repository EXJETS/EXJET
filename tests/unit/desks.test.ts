import { describe, expect, it } from "vitest";
import { deskFor, getService, inboxAddress } from "@/lib/catalog";

describe("request inboxes", () => {
  it("routes jet charter and confirmed one ways to charter@exjet.com", () => {
    expect(deskFor("jet").email).toBe("charter@exjet.com");
    expect(deskFor(null).email).toBe("charter@exjet.com");
    expect(deskFor("empty-legs").email).toBe("charter@exjet.com");
    expect(inboxAddress(getService("private-jet-charter")!.inbox)).toBe("charter@exjet.com");
  });
  it("routes group charter to group@exjet.com", () => {
    expect(deskFor("airliner").email).toBe("group@exjet.com");
    expect(inboxAddress(getService("group-charter")!.inbox)).toBe("group@exjet.com");
  });
  it("routes cargo charter to cargo@exjet.com", () => {
    expect(deskFor("cargo").email).toBe("cargo@exjet.com");
    expect(inboxAddress(getService("cargo-charter")!.inbox)).toBe("cargo@exjet.com");
  });
});
