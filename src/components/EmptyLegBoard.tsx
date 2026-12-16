import Link from "next/link";
import { RouteHero } from "@/components/Iata";
import { SAMPLE_LEGS, type SampleLeg } from "@/content/empty-legs";

const day = (offset: number) => {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};
const dayShort = (offset: number) => {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};
export const legWindow = (l: SampleLeg) => l.windowDays > 1 ? `${day(l.inDays)} to ${day(l.inDays + l.windowDays - 1)}` : day(l.inDays);
const legDate = (l: SampleLeg) => l.windowDays > 1 ? `${dayShort(l.inDays)} to ${dayShort(l.inDays + l.windowDays - 1)}` : dayShort(l.inDays);

/** One confirmed one way (wireframe v3, Dec 16 2026) as a boarding pass: a night strip with the
 *  label and date, the route large in Michroma, a perforated tear, then aircraft, seats and the
 *  operator, and the request action. */
export function LegCard({ l, href = `/empty-legs?leg=${l.ref}#request` }: { l: SampleLeg; href?: string }) {
  return (
    <Link href={href} className="group flex h-full flex-col bg-white text-ink ring-1 ring-line transition duration-300 hover:ring-navy/40">
      <div className="flex items-center justify-between bg-navy px-6 py-3.5 text-white lg:px-7">
        <span className="caption-light text-white">Confirmed one way</span>
        <span className="text-[12px] text-white/70 num">{legDate(l)}</span>
      </div>
      <div className="px-6 pb-6 pt-8 lg:px-7"><RouteHero size="lg" from={l.from} to={l.to} fromCity={l.fromCity} toCity={l.toCity} /></div>
      <div className="relative mx-6 border-t border-dashed border-rule lg:mx-7" aria-hidden>
        <span className="absolute -left-[33px] -top-[9px] h-[18px] w-[18px] rounded-full bg-mist lg:-left-[37px]" />
        <span className="absolute -right-[33px] -top-[9px] h-[18px] w-[18px] rounded-full bg-mist lg:-right-[37px]" />
      </div>
      <dl className="grid grid-cols-[1.6fr_0.6fr] gap-x-4 px-6 pt-5 lg:px-7">
        {([["Aircraft", l.type], ["Seats", l.seats]] as const).map(([c, v]) => (
          <div key={c} className="min-w-0"><dt className="caption">{c}</dt><dd className="mt-2 truncate text-[15px] num">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-auto flex items-center justify-between px-6 pb-6 pt-6 text-[12px] text-graphite lg:px-7">
        <span>{l.operator} · Sample</span>
        <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-ink underline decoration-rule underline-offset-[6px] group-hover:decoration-navy">Request</span>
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
          <p className="eyebrow">Confirmed one ways</p>
          <h2 id="open-legs" className="h2 mt-3">One way, this week</h2>
        </div>
        <p className="text-[13px] text-graphite">{SAMPLE_LEGS.length} sample flights · Whole aircraft · Priced by the operator</p>
      </div>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {SAMPLE_LEGS.map((l) => <li key={l.ref}><LegCard l={l} /></li>)}
      </ul>
      <p className="mt-6 text-[12px] text-palladium">Samples for layout only. Live flights come from operators as they release them, each confirmed by the operator before you pay.</p>
    </section>
  );
}
