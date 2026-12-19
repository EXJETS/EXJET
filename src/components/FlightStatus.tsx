import { JetArrival, JetDeparture, JetLive, JetProfile } from "@/components/icons";
import { flightProvider, type FlightPhase } from "@/lib/flightdata";
import { Iata } from "./Iata";

/** Flight status card, Flighty style. Staging data comes from the fixture feed and is labelled Sample. */
export async function FlightStatusCard({ from, to, fromCity, toCity, departLocal, arriveLocal, phase }: {
  from: string; to: string; fromCity?: string; toCity?: string; departLocal: string; arriveLocal?: string | null; phase?: FlightPhase;
}) {
  const s = await flightProvider().status({ from, to, departLocal, arriveLocal, phase });
  const air = s.phase === "enroute";
  const t = (v?: string | null) => (v ? v.slice(11, 16) : "--:--");
  return (
    <section aria-label="Flight status" className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
        <p className="label-caps flex items-center gap-2"><JetLive size={14} aria-hidden /> Flight status</p>
        <span className="pill bg-mist text-graphite" title="Fixture feed. Not live ADS-B data.">Sample</span>
      </div>
      <div className="px-5 py-4">
        <div className="flex items-center gap-2">
          {air ? <span className="live-dot" aria-hidden /> : null}
          <p className={`text-[17px] font-semibold ${air || s.phase === "landed" || s.phase === "arrived" ? "text-ok" : "text-ink"}`}>{s.label}</p>
        </div>
        <p className="mt-0.5 text-[13.5px] text-graphite">{s.detail}</p>

        <div className="mt-5 grid grid-cols-[auto_1fr_auto] items-center gap-3">
          <div>
            <Iata code={from} tone="status" />
            <p className="num mt-1.5 text-[20px] font-semibold leading-none">{t(departLocal)}</p>
            {fromCity && <p className="mt-1 text-[12px] text-graphite">{fromCity}</p>}
          </div>
          <div className="relative h-6" aria-hidden>
            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-silver" />
            <div className="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 bg-ink" style={{ width: `${Math.round(s.progress * 100)}%` }} />
            <JetProfile size={18} className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 text-ink" style={{ left: `${Math.round(s.progress * 100)}%` }} />
          </div>
          <div className="text-right">
            <Iata code={to} tone="status" />
            <p className="num mt-1.5 text-[20px] font-semibold leading-none">{t(arriveLocal)}</p>
            {toCity && <p className="mt-1 text-[12px] text-graphite">{toCity}</p>}
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 text-[12px]">
          <div><dt className="label-caps flex items-center gap-1"><JetDeparture size={12} aria-hidden /> Depart</dt><dd className="num mt-1 text-[14px] font-semibold text-ink">{t(departLocal)} local</dd></div>
          <div><dt className="label-caps">Altitude</dt><dd className="num mt-1 text-[14px] font-semibold text-ink">{s.altitudeFt ? `${s.altitudeFt.toLocaleString("en-US")} ft` : "On ground"}</dd></div>
          <div className="text-right"><dt className="label-caps flex items-center justify-end gap-1"><JetArrival size={12} aria-hidden /> Arrive</dt><dd className="num mt-1 text-[14px] font-semibold text-ink">{t(arriveLocal)} local</dd></div>
        </dl>
        <p className="mt-4 text-[11.5px] text-palladium">Sample status from the staging fixture feed. Live ADS-B tracking connects after EXJET selects a provider.</p>
      </div>
    </section>
  );
}
