import type { Metadata } from "next";
import Link from "next/link";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { SAMPLE_LEGS, getSampleLeg, type SampleLeg } from "@/content/empty-legs";
import { OneWayPost } from "@/components/x/cards";
import { XI } from "@/components/x/icons";
import { currentUser } from "@/lib/session";
import { BROKER_SHORT } from "@/lib/legal";

export const metadata: Metadata = { title: "Confirmed One Way Private Jet Flights", description: "Confirmed one way private jet flights: set departures, firm prices, the whole aircraft and the operator named before you pay.", alternates: { canonical: "/empty-legs" } };
export const dynamic = "force-dynamic";

// Confirmed one ways (empty legs), EXJET booking design. Sample flights on staging.
const REGIONS: [string, string, string[]][] = [
  ["texas", "Texas", ["KDAL", "KDFW", "KADS", "KHOU", "KIAH", "KAUS", "KSAT"]],
  ["mountains", "Mountains", ["KASE", "KEGE", "KSUN", "KJAC", "KTEX", "KBZN"]],
  ["northeast", "Northeast", ["KTEB", "KHPN", "KBED", "KMMU"]],
  ["florida", "Florida", ["KPBI", "KOPF", "KFLL", "KMIA", "KAPF"]],
  ["west", "West", ["KVNY", "KLAS", "KSDL", "KSNA", "KSFO"]],
  ["international", "International", []],
];
const inRegion = (l: SampleLeg, r: string) => {
  const reg = REGIONS.find(([k]) => k === r);
  if (!reg) return true;
  if (r === "international") return ![l.from, l.to].every((c) => c.startsWith("K"));
  return reg[2].includes(l.from) || reg[2].includes(l.to);
};

export default async function OneWays({ searchParams }: { searchParams: Promise<{ r?: string; leg?: string }> }) {
  const sp = await searchParams;
  const r = REGIONS.some(([k]) => k === sp.r) ? sp.r! : "";
  const legs = SAMPLE_LEGS.filter((l) => inRegion(l, r));
  const pick = getSampleLeg(sp.leg);
  const user = await currentUser();
  const defaults = user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {};
  return (
    <div className="x-wrap x-pg">
      <div className="x-ph2"><div className="x-cap">Confirmed one ways</div><h1>Set departures. Firm prices.</h1><p>Aircraft already flying your way. Book the whole cabin. <span className="x-smp">Sample</span></p></div>
      <nav className="x-chips" aria-label="Region">
        <Link href="/empty-legs" className={!r ? "x-on" : undefined}>All</Link>
        {REGIONS.map(([k, l]) => <Link key={k} href={`/empty-legs?r=${k}`} className={r === k ? "x-on" : undefined}>{l}</Link>)}
      </nav>
      {legs.length ? <div className="x-owl">{legs.map((l) => <OneWayPost key={l.ref} l={l} cta />)}</div>
        : <p className="x-note"><XI n="info" />No one ways in this region this week. Register your routes below to hear first.</p>}
      <p className="x-note">{BROKER_SHORT} One ways follow the operator&apos;s schedule and are offered until the operator confirms them for you.</p>

      <div className="x-mgrid" style={{ marginTop: 40 }}>
        <div className="x-blk" style={{ border: 0, paddingTop: 0 }}><h2>How one ways work</h2>
          <ul className="x-ul">
            <li><XI n="cal" /><span><b>Fixed route and date.</b> One way, on the operator&apos;s schedule.</span></li>
            <li><XI n="user" /><span><b>Operator named.</b> Shown on every flight before you request.</span></li>
            <li><XI n="shield" /><span><b>Confirmed before you pay.</b> The operator confirms the flight first. If the operator cancels, you get a full refund.</span></li>
          </ul>
        </div>
        <section id="request" className="x-apply">
          <div className="x-cap">{pick ? `${pick.ref} · ${pick.from} to ${pick.to}` : "Alerts"}</div>
          <h2>{pick ? "Request this flight" : "Register your routes"}</h2>
          {pick && <p className="x-note" style={{ marginTop: 6 }}>{pick.maker} {pick.type}, {pick.seats} seats. The trip desk confirms with the operator before anything is charged.</p>}
          <div style={{ marginTop: 16 }}>
            <InquiryForm service="empty-legs" submitLabel={pick ? "Request this flight" : "Register your routes"} inboxLabel="charter@exjet.com" defaults={defaults}
              hidden={pick ? { leg: `${pick.ref} ${pick.from} to ${pick.to}, ${pick.maker} ${pick.type}` } : {}}
              fields={pick ? [{ name: "passengers", label: "Travelers", type: "number" }] : [
                { name: "routes", label: "Usual routes" },
                { name: "aircraft_class", label: "Cabin", type: "select", options: ["Any", "Light", "Midsize", "Super midsize", "Heavy", "Ultra long range"] },
                { name: "passengers", label: "Travelers", type: "number" },
              ]} />
          </div>
        </section>
      </div>
    </div>
  );
}
