import type { Metadata } from "next";
import { staffActor } from "@/lib/mkt/web";
import { StagingNote } from "@/components/mkt/Fictional";
import { OpsNav } from "./_ui/OpsNav";

export const metadata: Metadata = { title: "EXJET operations", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function OpsLayout({ children }: { children: React.ReactNode }) {
  const a = await staffActor("/ops");
  return (
    <div className="wrap py-6 lg:py-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div><p className="eyebrow">EXJET operations · {a.role}</p><h1 className="text-[26px] font-semibold tracking-tight">Marketplace console</h1></div>
      </div>
      <OpsNav />
      <div className="my-4"><StagingNote>Staging. Data is fictional or imported for testing. Email goes to a sink, payments use the EXPAY sandbox, and nothing reaches a real operator, traveler or bank.</StagingNote></div>
      {children}
    </div>
  );
}
