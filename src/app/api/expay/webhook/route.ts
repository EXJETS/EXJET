// EXPAY provider webhook. Verifies the signature, then hands the event to the
// idempotent handler, which ignores duplicates and out of order events.
import { NextResponse } from "next/server";
import { marketplaceEnabled } from "@/lib/mkt/core";
import { handleProviderWebhook } from "@/lib/mkt/expay";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!marketplaceEnabled()) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const body = await req.text();
  if (body.length > 64_000) return NextResponse.json({ error: "too_large" }, { status: 413 });
  const outcome = await handleProviderWebhook(body, req.headers.get("expay-signature"));
  if (outcome.result === "rejected") return NextResponse.json({ error: outcome.detail }, { status: 401 });
  // Duplicates and stale events are acknowledged so the provider stops retrying.
  return NextResponse.json({ received: true, result: outcome.result });
}
