import { CONCIERGE_SHOWN } from "@/lib/site-services";
import { TAX_SHORT } from "@/lib/pricing";
import { WIRE_LINE } from "@/lib/booking-terms";
import { FLOW } from "./FlowSteps";
import { XI } from "./icons";

// Step 4 of the website wireframe (Dec 20 2026): RFQ submitted, with what happens next.
export function RfqSubmitted({ refCode, desk }: { refCode: string; desk?: { name: string; email: string } }) {
  const next: [string, string, string][] = [
    ["mail", "Quotes arrive here", `Each quote names the aircraft, the Part 135 operator and one point to point total: occupied and non occupied legs, positioning to your departure airport and on to your arrival airport, subject to ${TAX_SHORT}. We email you as each one comes in${desk ? `, from our ${desk.name} at ${desk.email}` : ""}.`],
    ["check", "You choose a quote", "Accept the one that suits you and sign the operator's charter agreement."],
    ["wal", "Pay by card or wire", `Card, or wire. ${WIRE_LINE}`],
    ["plane", "Fly on your time", "The operator confirms crew and aircraft and holds operational control of the flight."],
  ];
  return (
    <section className="x-rfqok" aria-label="RFQ submitted">
      <ol className="x-flowl" aria-label="Charter request steps">
        {FLOW.map((s) => <li key={s}><b><XI n="check" /></b>{s}</li>)}
      </ol>
      <p className="x-cap">Request {refCode}</p>
      <h2>RFQ submitted</h2>
      <p className="x-lead">Operators are reviewing your trip now. No charge to request.</p>
      <ol className="x-nx">
        {next.map(([i, t, d], k) => <li key={t}><span><XI n={i} /></span><div><b>{k + 1}. {t}</b><p>{d}</p></div></li>)}
      </ol>
      {CONCIERGE_SHOWN && <p className="x-lead x-rfqcq">Need a hotel, a car or a chauffeur at the other end? Add one, or the full bundle, under Around this trip. The same desk arranges it.</p>}
    </section>
  );
}
