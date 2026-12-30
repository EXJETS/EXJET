import { XHead, XSection } from "@/components/x/page";

// Section and PageHead now render the charter first x system (EXJET, Dec 20 2026:
// "Modernize the whole website pages based on private jet charter"), so every
// inner page shares the booking app's look. The old index numerals are dropped.
export function Section({ eyebrow, title, intro, href, hrefLabel, children }: {
  eyebrow?: string; index?: number; title: string; intro?: string; href?: string; hrefLabel?: string; children: React.ReactNode; className?: string;
}) {
  return <XSection cap={eyebrow} title={title} intro={intro} href={href} label={hrefLabel ?? "All"}>{children}</XSection>;
}

// Page header for inner pages: the navy head band.
export function PageHead({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children?: React.ReactNode }) {
  return <XHead cap={eyebrow} title={title} intro={intro}>{children}</XHead>;
}


export function Notice({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "ok" | "warn" | "bad" }) {
  const t = { neutral: "border-line bg-mist text-charcoal", ok: "border-ok/20 bg-[#eef7f1] text-ok", warn: "border-warn/20 bg-[#fcf5e6] text-warn", bad: "border-bad/20 bg-[#fbefee] text-bad" }[tone];
  return <div className={`rounded-lg border px-4 py-3 text-[14px] ${t}`}>{children}</div>;
}
