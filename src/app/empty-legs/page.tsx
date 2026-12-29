import type { Metadata } from "next";
import { PAY_FAQ } from "@/lib/booking-terms";
import Link from "next/link";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { liveOneWays, liveOneWay, oneWayWindow, type OneWay } from "@/lib/one-ways";
import { OneWayPost } from "@/components/x/cards";
import { XI } from "@/components/x/icons";
import { OneDesk, XFaq, XHead, XRequest, XSection } from "@/components/x/page";
import { Steps } from "@/components/brand/Editorial";
import { currentUser } from "@/lib/session";
import { BROKER_SHORT } from "@/lib/legal";

export const metadata: Metadata = { title: "Confirmed One Way Private Jet Flights", description: "Confirmed one way private jet flights: set departures, firm prices, the whole aircraft and the operator named before you pay.", alternates: { canonical: "/empty-legs" } };
export const dynamic = "force-dynamic";

// Confirmed one ways (empty legs), posted by the EXJET desk at /admin/one-ways.
const REGIONS: [string, string, string[]][] = [
  ["texas", "Texas", ["KDAL", "KDFW", "KADS", "KHOU", "KIAH", "KAUS", "KSAT"]],
  ["mountains", "Mountains", ["KASE", "KEGE", "KSUN", "KJAC", "KTEX", "KBZN"]],
  ["northeast", "Northeast", ["KTEB", "KHPN", "KBED", "KMMU"]],
  ["florida", "Florida", ["KPBI", "KOPF", "KFLL", "KMIA", "KAPF"]],
  ["west", "West", ["KVNY", "KLAS", "KSDL", "KSNA", "KSFO"]],
  ["international", "International", []],
];
const FAQ = [
  { q: "What is a confirmed one way?", a: "An aircraft repositioning on a set route and date. You book the whole cabin at a firm price." },
  { q: "Can the time move?", a: "The flight follows the operator's schedule. The trip desk confirms the time before you pay." },
  { q: "Who operates the flight?", a: "A Part 135 operator, named in writing before you pay. EXJET does not operate aircraft." },
  { q: "What if the operator cancels?", a: "You get a full refund." },
  PAY_FAQ,
];
const inRegion = (l: OneWay, r: string) => {
  const reg = REGIONS.find(([k]) => k === r);
  if (!reg) return true;
  if (r === "international") return ![l.from_icao, l.to_icao].every((c) => c.startsWith("K"));
  return reg[2].includes(l.from_icao) || reg[2].includes(l.to_icao);
};

export default async function OneWays({ searchParams }: { searchParams: Promise<{ r?: string; leg?: string }> }) {
  const sp = await searchParams;
  const r = REGIONS.some(([k]) => k === sp.r) ? sp.r! : "";
  const all = await liveOneWays();
  const legs = all.filter((l) => inRegion(l, r));
  const pick = await liveOneWay(sp.leg);
  const user = await currentUser();
  const defaults = user ? { name: [user.first_name, user.last_name].filter(Boolean).join(" "), email: user.email, phone: user.phone ?? "", company: user.company_name ?? "" } : {};
  return (
    <>
      <XHead cap="Confirmed one ways" title="Set departures. Firm prices." intro="Aircraft already flying your way. Book the whole cabin."
        crumbs={[["Home", "/"], ["Confirmed one ways"]]} photo={{ src: "/images/gulfstream-g700-water.webp", alt: "Gulfstream G700 over open water" }}
        actions={<><a href="#flights" className="e-btn e-lt">See this week</a><a href="#request" className="e-btn e-gh">Register your routes</a></>}
        facts={[{ k: "Whole aircraft", v: "The cabin is yours." }, { k: "Operator named", v: "In writing, before you pay." }, { k: "Confirmed first", v: "Then you pay. Full refund if the operator cancels." }]} />

      <section className="e-sec" id="flights"><div className="e-wrap">
        <div className="e-sh"><div><div className="e-cap">This week</div><h2>One ways by region</h2><p>{all.length ? `${all.length} ${all.length === 1 ? "flight" : "flights"} listed. Each is confirmed with the operator before you pay.` : "New flights post here as operators release them."}</p></div></div>
        <nav className="e-pills" aria-label="Region">
          <Link href="/empty-legs#flights" className={!r ? "e-on" : undefined}>All</Link>
          {REGIONS.map(([k, l]) => <Link key={k} href={`/empty-legs?r=${k}#flights`} className={r === k ? "e-on" : undefined}>{l}</Link>)}
        </nav>
        {legs.length ? <div className="x-owl">{legs.map((l) => <OneWayPost key={l.ref} l={l} cta />)}</div>
          : <p className="x-note"><XI n="info" />{all.length ? "No one ways in this region right now." : "No one ways are listed right now."} Register your routes below to hear first.</p>}
      </div></section>

      <XSection cap="Confirmed one ways" title="How it works" mist>
        <Steps steps={[
          { icon: "tko", title: "Pick a flight", body: "Fixed route and date, on the operator's schedule." },
          { icon: "mail", title: "Request it", body: "Travelers and contact. No charge yet." },
          { icon: "shield", title: "Operator confirms", body: "The trip desk confirms the flight with the operator." },
          { icon: "plane", title: "Pay and fly", body: "One total price. Full refund if the operator cancels." },
        ]} />
      </XSection>

      <XRequest cap={pick ? `${pick.ref} · ${pick.from_icao} to ${pick.to_icao}` : "Alerts"} title={pick ? "Request this flight" : "Register your routes"}
        lead={pick ? `${pick.maker} ${pick.type}, ${pick.seats} seats, ${oneWayWindow(pick)}. The trip desk confirms with the operator before anything is charged.` : "Tell us where you fly. New one ways on your routes come to you first."}
        points={[["mail", "Requests go to charter@exjet.com.", "Answered by the trip desk."], ["shield", "Nothing is charged", "until the operator confirms."]]}>
        <div className="x-cap">{pick ? "Request" : "Alerts"}</div>
        <h3 className="x-fh">{pick ? "Your details" : "Your routes"}</h3>
        <div style={{ marginTop: 16 }}>
          <InquiryForm service="empty-legs" submitLabel={pick ? "Request this flight" : "Register your routes"} inboxLabel="charter@exjet.com" defaults={defaults}
            hidden={pick ? { leg: `${pick.ref} ${pick.from_icao} to ${pick.to_icao}, ${oneWayWindow(pick)}, ${pick.maker} ${pick.type}` } : {}}
            fields={pick ? [{ name: "passengers", label: "Travelers", type: "number" }] : [
              { name: "routes", label: "Usual routes" },
              { name: "aircraft_class", label: "Aircraft category", type: "select", options: ["Any", "Light", "Midsize", "Super midsize", "Heavy", "Ultra long range"] },
              { name: "passengers", label: "Travelers", type: "number" },
            ]} />
        </div>
      </XRequest>

      <XSection cap="Questions" title="Before you book"><XFaq items={FAQ} /></XSection>

      <div className="e-sticky"><a href="#request" className="e-btn">{pick ? "Request this flight" : "Register your routes"}</a></div>
      <OneDesk exclude="empty-legs" fine={<>{BROKER_SHORT} One ways follow the operator&apos;s schedule and are offered until the operator confirms them for you.</>} />
    </>
  );
}
