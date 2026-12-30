// Small helpers for marketplace server actions: who is acting, and how to send
// the result back to the page as a short message.
import { redirect } from "next/navigation";
import { currentUser } from "../session";
import { actorFor, marketplaceEnabled, type Actor } from "./core";
import { errMsg } from "./web";

export async function actionActor(next: string): Promise<Actor> {
  if (!marketplaceEnabled()) redirect("/");
  const u = await currentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  return actorFor(u);
}

export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** Run fn and redirect back to path with ok or err set. */
export async function run(path: string, okMsg: string, fn: () => Promise<string | void>): Promise<never> {
  let target: string;
  try {
    const custom = await fn();
    target = custom && custom.startsWith("/") ? custom : withParam(path, "ok", custom || okMsg);
  } catch (e) {
    target = withParam(path, "err", errMsg(e));
  }
  redirect(target);
}

export function withParam(path: string, key: string, value: string) {
  const [base, hash] = path.split("#");
  const sep = base.includes("?") ? "&" : "?";
  return `${base}${sep}${key}=${encodeURIComponent(value.slice(0, 300))}${hash ? `#${hash}` : ""}`;
}
