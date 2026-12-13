import { ExjetMark } from "./BrandMark";

/**
 * EXJET member card concept. Design study only: no card program, issuer or
 * network exists, so the partner slot stays blank and no number is real.
 */
export function MemberCardConcept({ name = "Member name", className = "" }: { name?: string; className?: string }) {
  return (
    <figure className={className}>
      <div className="relative aspect-[1.586] w-full max-w-[380px] overflow-hidden rounded-[14px] bg-[linear-gradient(135deg,#14305f_0%,#0a1f44_55%,#071634_100%)] p-[6%] text-white shadow-[0_18px_40px_-18px_rgba(10,31,68,.55)] ring-1 ring-white/10">
        <div className="pointer-events-none absolute -right-[18%] -top-[30%] h-[110%] w-[70%] rotate-[18deg] bg-[linear-gradient(90deg,transparent,rgba(169,175,183,.16),transparent)]" aria-hidden />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="flex items-center gap-2"><ExjetMark size={26} dark /><span className="text-[13px] font-extrabold tracking-[0.2em]">EXJET</span></span>
            <span className="rounded-[4px] border border-dashed border-white/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white/55">Partner</span>
          </div>
          <div className="h-[22%] w-[15%] rounded-[5px] bg-[linear-gradient(135deg,#e6e7e8,#a9afb7_60%,#858c97)] ring-1 ring-black/10" aria-hidden />
          <div>
            <p className="num font-mono text-[clamp(12px,3.6vw,15px)] tracking-[0.16em] text-white/85">•••• •••• •••• 0000</p>
            <div className="mt-2 flex items-end justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/80">{name}</p>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#a9afb7]">Founding member</p>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-[12px] text-graphite">Concept. EXJET has no card program yet; the partner slot stays blank until an agreement is signed.</figcaption>
    </figure>
  );
}
