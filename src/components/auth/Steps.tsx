import { Check } from "@/components/icons";

export function Steps({ at, withIdentity = false }: { at: 0 | 1 | 2; withIdentity?: boolean }) {
  const steps = withIdentity ? ["Email", "Phone", "Identity"] : ["Email code", "Phone code"];
  return (
    <ol className={`mb-8 grid gap-2 text-[12px] font-semibold ${withIdentity ? "grid-cols-3" : "grid-cols-2"}`}>
      {steps.map((s, i) => (
        <li key={s}>
          <span className={`block h-1 rounded-full ${i <= at ? "bg-ink" : "bg-platinum"}`} />
          <span className={`mt-2 inline-flex items-center gap-1 ${i === at ? "text-ink" : "text-palladium"}`}>{i < at && <Check size={13} />}{s}</span>
        </li>
      ))}
    </ol>
  );
}
