import { Gauge, History, MessageSquare } from "@/components/icons";
import { ListingCard, Flag } from "@/components/ListingCard";
import { lotTitle, type Lot } from "@/content/auctions";
import { Countdown } from "./Countdown";

const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/** Auction card: countdown and bid count on the image, high bid as the figure. */
export function LotCard({ lot, endsAt }: { lot: Lot; endsAt: string }) {
  return (
    <ListingCard
      href={`/jets-for-sale/lot/${lot.slug}`} photo={lot.photo} category={lot.category} alt={lotTitle(lot)}
      flags={<>{!lot.reserve && <Flag tone="navy">No reserve</Flag>}<Flag>Sample lot</Flag></>}
      strip={<><span className="inline-flex items-center gap-2"><span className="text-white/55">Ends</span><Countdown endsAt={endsAt} /></span><span className="code">{lot.bids} bids</span></>}
      eyebrow={`${lot.location} · ${lot.seller}`} title={lotTitle(lot)}
      facts={[[History, `${lot.totalTime.toLocaleString()} hrs`], [Gauge, `${lot.landings.toLocaleString()} landings`], [MessageSquare, `${lot.comments}`]]}
      figureLabel="High bid" figure={usd(lot.highBidUsd)} aside={`${lot.watchers} watching`}
    />
  );
}
