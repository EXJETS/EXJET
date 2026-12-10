import { q } from "./db";

export async function logEvent(kind: string, ref: string | null, actor: string | null, payload: Record<string, unknown> = {}) {
  await q("insert into events (kind, ref, actor, payload) values ($1,$2,$3,$4)", [kind, ref, actor, JSON.stringify(payload)]);
}
