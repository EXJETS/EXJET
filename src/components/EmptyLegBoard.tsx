import { ListingCard, Flag } from "@/components/ListingCard";
import { CabinSeat, CalendarDays, JetDeparture } from "@/components/icons";
import { SAMPLE_LEGS, type SampleLeg } from "@/content/empty-legs";

const day = (offset: number) => {
  const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + offset);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};
export const legWindow = (l: SampleLeg) => l.windowDays > 1 ? `${day(l.inDays)} to ${day(l.inDays + l.windowDays - 1)}` : day(l.inDays);

// Public board of open one way legs. Each card opens the request form with
// that leg attached, so the desk knows which flight the member wants.
export function EmptyLegBoard() {
  return (
    <section className="wrap py-12 lg:py-20" aria-labelledby="open-legs">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink pb-4">
        <div>
          <p className="eyebrow">Open legs</p>
          <h2 id="open-legs" className="mt-3 font-semibold text-[21px] leading-[1.2] tracking-[-0.01em] lg:text-[28px]">One way, this week</h2>
        </div>
        <p className="text-[13px] text-graphite">{SAMPLE_LEGS.length} sample legs · Whole aircraft · Priced by the operator</p>
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SAMPLE_LEGS.map((l) => (
          <li key={l.ref} className="flex">
            <ListingCard
              href={`/empty-legs?leg=${l.ref}#request`}
              photo={l.photo} category={l.category} alt={`${l.maker} ${l.type}`}
              flags={<><Flag tone="navy">One way</Flag><Flag>Sample</Flag></>}
              strip={<><span className="inline-flex items-center gap-1.5"><JetDeparture size={14} className="text-depart" />{l.from} to {l.to}</span><span className="text-white/70">{l.operator}</span></>}
              eyebrow={`${l.fromCity} to ${l.toCity}`}
              title={`${l.maker} ${l.type}`}
              facts={[[CalendarDays, legWindow(l)], [CabinSeat, `${l.seats} seats`]]}
              figureLabel="Price" figure="On request"
              aside={<span className="font-medium text-ink">Request leg</span>}
            />
          </li>
        ))}
      </ul>
      <p className="mt-6 text-[12px] text-palladium">Samples for layout only. Live legs come from operators as they release them, and every leg is confirmed by the operator before you pay.</p>
    </section>
  );
}
