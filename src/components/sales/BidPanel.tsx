"use client";
import { useState } from "react";
import { Eye, Lock } from "@/components/icons";
import { Countdown } from "./Countdown";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

// Bid box for a lot. Staging preview: nothing is placed, held or charged.
export function BidPanel({ endsAt, highBidUsd, bids, watchers, increment, reserve }: {
  endsAt: string; highBidUsd: number; bids: number; watchers: number; increment: number; reserve: boolean;
}) {
  const min = highBidUsd + increment;
  const [amount, setAmount] = useState(String(min));
  const [watching, setWatching] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="border border-platinum bg-white">
      <div className="grid grid-cols-3 divide-x divide-platinum border-b border-platinum bg-night text-white">
        <div className="p-3 lg:p-4"><p className="text-[10px] uppercase tracking-[0.14em] text-white/55">Time left</p><Countdown endsAt={endsAt} className="mt-1 block text-[16px] font-semibold lg:text-[18px]" /></div>
        <div className="p-3 lg:p-4"><p className="text-[10px] uppercase tracking-[0.14em] text-white/55">High bid</p><p className="code mt-1 text-[16px] font-semibold lg:text-[18px]">{usd(highBidUsd)}</p></div>
        <div className="p-3 lg:p-4"><p className="text-[10px] uppercase tracking-[0.14em] text-white/55">Bids</p><p className="code mt-1 text-[16px] font-semibold lg:text-[18px]">{bids}</p></div>
      </div>
      <form className="space-y-3 p-4 lg:p-5" onSubmit={(e) => { e.preventDefault(); setNote("Staging preview. No bid was placed."); }}>
        <p className="text-[12.5px] text-graphite">{reserve ? "Reserve applies. The seller sets a minimum price." : "No reserve. The high bid at the close wins."}</p>
        <label className="block">
          <span className="label">Your bid, USD</span>
          <input className="field code" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))} />
          <span className="mt-1 block text-[12px] text-palladium">Minimum {usd(min)}. Steps of {usd(increment)}.</span>
        </label>
        <button className="btn-primary w-full"><Lock size={15} /> Place bid</button>
        <button type="button" onClick={() => setWatching((w) => !w)} className="btn-secondary w-full" aria-pressed={watching}>
          <Eye size={15} /> {watching ? "Watching" : "Watch"} · {watchers + (watching ? 1 : 0)}
        </button>
        <p className="text-[12px] leading-snug text-palladium">Bidding opens to registered bidders after identity and funds verification. Terms are confirmed before launch.</p>
        {note && <p role="status" className="border-l-2 border-depart bg-mist px-3 py-2 text-[12.5px] text-charcoal">{note}</p>}
      </form>
    </div>
  );
}
