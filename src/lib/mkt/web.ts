// Helpers for marketplace pages and server actions.
import { notFound as nextNotFound } from "next/navigation";
import { currentUser, requireUser } from "../session";
import { actorFor, isStaff, marketplaceEnabled, MktError, type Actor } from "./core";

export function requireMarketplace() {
  if (!marketplaceEnabled()) nextNotFound();
}

/** Signed-in actor for a marketplace page, or a redirect to sign in. */
export async function pageActor(next: string): Promise<Actor> {
  requireMarketplace();
  const u = await requireUser(next);
  return actorFor(u);
}

export async function optionalActor(): Promise<Actor | null> {
  requireMarketplace();
  const u = await currentUser();
  return u ? actorFor(u) : null;
}

export async function staffActor(next: string): Promise<Actor> {
  const a = await pageActor(next);
  if (!isStaff(a)) nextNotFound();
  return a;
}

/** Turn a thrown error into a short message that is safe to show. */
export function errMsg(e: unknown): string {
  if (e instanceof MktError) return e.message;
  if (e && typeof e === "object" && "issues" in e && Array.isArray((e as { issues: unknown[] }).issues)) {
    const first = (e as { issues: { message?: string; path?: unknown[] }[] }).issues[0];
    return first?.message ? `${first.path?.length ? `${first.path.join(".")}: ` : ""}${first.message}` : "Check the details and try again.";
  }
  if (e instanceof Error && /expired/i.test(e.message)) return e.message;
  if (e && typeof e === "object" && "digest" in e) throw e; // let Next.js redirects through
  console.error(e);
  return "Something went wrong. Try again.";
}

export type ActionState = { ok?: string; error?: string } | null;
