import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StaffNav, type StaffLink } from "./StaffNav";

/**
 * The staff workspace: a desktop tool with a dark sidebar, kept apart from the
 * traveler app. Used by EXJET operations and the partner portal.
 */
export function StaffShell({ title, who, links, children, note }: { title: string; who: string; links: StaffLink[]; children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-mist lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="hidden flex-col gap-6 bg-charcoal px-4 py-5 text-white lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <div className="flex items-center gap-2 px-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/exjet-chevron-light.svg" alt="EXJET" width={52} height={29} className="h-6 w-auto" />
          <span className="text-[13px] font-medium text-[#aab3c2]">{title}</span>
        </div>
        <div className="flex-1 overflow-y-auto"><StaffNav links={links} /></div>
        <div className="space-y-2 border-t border-white/10 px-2 pt-4 text-[12px] text-[#aab3c2]">
          <p className="truncate">{who}</p>
          <Link href="/" className="inline-flex items-center gap-1.5 text-white hover:underline"><ArrowLeft size={13} aria-hidden /> Traveler app</Link>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-platinum bg-white px-4 lg:hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/exjet-chevron.svg" alt="EXJET" width={52} height={29} className="h-5 w-auto" />
          <span className="truncate text-[14px] font-semibold">{title}</span>
          <Link href="/" className="ml-auto text-[13px] font-medium text-graphite">Exit</Link>
        </header>
        <div className="lg:hidden"><StaffNav links={links} /></div>
        <div className="mx-auto w-full max-w-[1280px] px-4 py-5 lg:px-8 lg:py-8">
          {note && <div className="mb-5">{note}</div>}
          {children}
        </div>
      </div>
    </div>
  );
}
