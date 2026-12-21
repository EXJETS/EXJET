import { MemberBand } from "@/components/x/page";
import type { Metadata } from "next";
import Link from "next/link";
import { FLEET, FleetCard, HowCharter, SecHead } from "@/components/x/cards";
import { XI } from "@/components/x/icons";

export const metadata: Metadata = {
  title: "The fleet",
  description: "Five classes of private jet, light to ultra long range. Seats, range, bags and hourly rate for each. Whole aircraft charter from EXJET.",
  alternates: { canonical: "/fleet" },
};

// Fleet (Dec 17 2026): the five charter classes, each with its rate and a
// Charter button into the booking flow.
export default function FleetPage() {
  return (
    <>
      <div className="x-wrap">
        <div className="x-ph2"><div className="x-cap">The fleet</div><h1>Aircraft categories</h1><p>Five classes. Part 135 operators only. The whole jet is yours.</p></div>
      </div>
      <div className="x-sec" style={{ paddingTop: 20 }}><div className="x-wrap">
        <div className="x-air">{FLEET.map((c) => <FleetCard key={c} c={c} book />)}</div>
        <p className="x-note"><XI n="info" />Rates are starting hourly rates for the class. Your quote names the operator, tail and crew before you pay.</p>
      </div></div>
      <div className="x-sec"><div className="x-wrap">
        <SecHead cap="Jet charter" title="How it works" />
        <HowCharter />
        <div style={{ marginTop: 24 }}><Link href="/" className="x-btn">Start a charter</Link></div>
      </div></div>
      <MemberBand />
    </>
  );
}
