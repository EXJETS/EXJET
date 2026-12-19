"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { submitViaQuoteLink } from "@/lib/mkt/rfq";
import { errMsg } from "@/lib/mkt/web";
import { withParam, str } from "@/lib/mkt/actions-util";

export async function submitQuoteAction(f: FormData) {
  const token = str(f, "token");
  const path = `/quote/${token}`;
  let target: string;
  try {
    const seqs = [...f.keys()].filter((k) => k.startsWith("price_")).map((k) => Number(k.slice(6))).sort((a, b) => a - b);
    const [unitId, modelId] = str(f, "unit").split("|");
    const taxAmount = str(f, "taxAmount");
    const res = await submitViaQuoteLink(token, {
      aircraftUnitId: unitId, aircraftModelId: modelId, currency: str(f, "currency"), seats: str(f, "seats"),
      legPrices: seqs.map((seq) => ({ seq, amount: str(f, `price_${seq}`) })),
      schedule: seqs.map((seq) => ({ seq, departLocal: str(f, `dep_${seq}`), arriveLocal: str(f, `arr_${seq}`) })),
      taxLines: taxAmount && Number(taxAmount) > 0 ? [{ label: str(f, "taxLabel") || "Taxes and fees", amount: taxAmount }] : [],
      terms: { cancellation: str(f, "cancellation"), ...(str(f, "other") ? { other: str(f, "other") } : {}) },
      includesChauffeur: f.get("includesChauffeur") === "on",
      validUntil: new Date(`${str(f, "validUntil")}Z`).toISOString(),
      ...(str(f, "approvalName") && str(f, "approvalRole") ? { approval: { name: str(f, "approvalName"), role: str(f, "approvalRole") } } : {}),
    }, { ip: (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() });
    target = withParam(path, "ok", `Quote ${(res as { offerRef?: string }).offerRef ?? ""} received. EXJET will review it before it is shown to the traveler.`);
  } catch (e) {
    target = withParam(path, "err", errMsg(e));
  }
  redirect(target);
}
