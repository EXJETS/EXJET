import * as I from "@/components/icons";

export const dynamic = "force-static";
export const metadata = { robots: { index: false } };

export default function IconSheet() {
  const entries = Object.entries(I).filter(([k, v]) => /^[A-Z]/.test(k) && (typeof v === "function" || typeof v === "object"));
  return (
    <main className="bg-white p-6">
      <div id="sheet" className="grid w-[1180px] grid-cols-12 gap-px bg-platinum p-px">
        {entries.map(([name, C]) => {
          const Icon = C as React.ComponentType<{ className?: string }>;
          return (
            <div key={name} className="flex h-[92px] flex-col items-center justify-center gap-2 bg-white text-navy">
              <Icon className="h-7 w-7" />
              <span className="max-w-full truncate px-1 text-[11px] text-graphite">{name}</span>
            </div>
          );
        })}
      </div>
    </main>
  );
}
