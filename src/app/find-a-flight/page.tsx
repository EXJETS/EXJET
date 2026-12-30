import { POINT_TO_POINT_SHORT } from "@/lib/member-savings";
import { MemberBand } from "@/components/x/page";
import type { Metadata } from "next";
import Link from "next/link";
import { XBookBox } from "@/components/x/XBookBox";
import { XSvcTabs } from "@/components/x/SvcTabs";
import { XI } from "@/components/x/icons";

export const metadata: Metadata = {
  title: "Find a flight",
  description: "Private jet charter worldwide with EXJET. Enter the route, travelers and bags; EXJET shows the jet classes that fit, with one total price.",
  alternates: { canonical: "/find-a-flight" },
};

// Find a flight (Dec 18): the same booking box as Home. Results show only the
// jet classes that fit the travelers, bags and longest flight, best fit first.
const STEPS: [string, string, string][] = [
  ["plane", "Your trip", "Route, date, travelers and bags."],
  ["seat", "Best fit", "Only jets with the seats, hold and range."],
  ["tix", "One total price", "Operator named before you pay."],
];

export default function FindAFlightPage() {
  return (
    <>
      <div className="x-bk"><div className="x-wrap">
        <XSvcTabs on="jets" />
        <XBookBox />
        <div className="x-trust">
          <span><XI n="shield" />Part 135 operators only</span>
          <span><XI n="tix" />{POINT_TO_POINT_SHORT}</span>
          <span className="x-dsk"><XI n="user" />Operator named before you pay</span>
        </div>
      </div></div>
      <div className="x-sec"><div className="x-wrap">
        <div className="x-ph2"><div className="x-cap">Find a flight</div><h1>Matched to your trip</h1><p>Every search shows only the jet classes that carry your party, your bags and your longest flight nonstop.</p></div>
        <ol className="x-steps3">
          {STEPS.map(([n, t, b]) => <li key={t}><XI n={n} /><b>{t}</b><span>{b}</span></li>)}
        </ol>
        <p className="x-note"><XI n="info" />Flexible on dates? <Link href="/empty-legs" className="x-lnk">See confirmed one ways</Link>.</p>
      </div></div>
      <MemberBand />
    </>
  );
}
