import Link from "next/link";
import { RouteHero } from "@/components/Iata";
import { SAMPLE_LEGS, type SampleLeg } from "@/content/empty-legs";

const day = (offset: number) => {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};
const dayShort = (offset: number) => {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};
export const legWindow = (l: SampleLeg) => l.windowDays > 1 ? `${day(l.inDays)} to ${day(l.inDays + l.windowDays - 1)}` : day(l.inDays);
const legDate = (l: SampleLeg) => l.windowDays > 1 ? `${dayShort(l.inDays)} to ${dayShort(l.inDays + l.windowDays - 1)}` : dayShort(l.inDays);

/** One empty leg as the identity's empty leg post: navy panel, the doc title,
 *  the route in Michroma across a long rule, then caption over value facts. */
export function LegCard({ l, href = `/empty-legs?leg=${l.ref}#request` }: { l: SampleLeg; href?: string }) {
  return (
    <Link href={href} className="group flex h-full flex-col bg-navy p-6 text-white transition hover:bg-navy-800 lg:p-7">
      <div className="flex items-center justify-between">
        <span className="doc-title text-[10px] text-silver">Empty leg</span>
        <span className="caption-light">Sample</span>
      </div>
      <div className="mt-10 lg:mt-12"><RouteHero light from={l.from} to={l.to} fromCity={l.fromCity} toCity={l.toCity} /></div>
      <div className="mt-8 border-t border-white/15 pt-5">
        <dl className="grid grid-cols-[1.1fr_1.4fr_0.7fr] gap-x-4">
          {([["Date", legDate(l)], ["Aircraft", l.type], ["Seats", l.seats]] as const).map(([c, v]) => (
            <div key={c} className="min-w-0"><dt className="caption-light">{c}</dt><dd className="mt-2 text-[13.5px] leading-snug num">{v}</dd></div>
          ))}
        </dl>
      </div>
      <div className="mt-6 flex items-center justify-between text-[12px] text-silver">
        <span>{l.operator}</span>
        <span className="text-white underline decoration-white/30 underline-offset-4 group-hover:decoration-white">Request leg</span>
      </div>
    </Link>
  );
}

// Public board of open one way legs. Each card opens the request form with
// that leg attached, so the desk knows which flight the member wants.
export function EmptyLegBoard() {
  return (
    <section className="wrap py-12 lg:py-20" aria-labelledby="open-legs">
      <div className="rule-key flex flex-wrap items-end justify-between gap-3 pt-5">
        <div>
          <p className="eyebrow">Open legs</p>
          <h2 id="open-legs" className="h2 mt-3">One way, this week</h2>
        </div>
        <p className="text-[13px] text-graphite">{SAMPLE_LEGS.length} sample legs · Whole aircraft · Priced by the operator</p>
      </div>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {SAMPLE_LEGS.map((l) => <li key={l.ref}><LegCard l={l} /></li>)}
      </ul>
      <p className="mt-6 text-[12px] text-palladium">Samples for layout only. Live legs come from operators as they release them, and every leg is confirmed by the operator before you pay.</p>
    </section>
  );
}
