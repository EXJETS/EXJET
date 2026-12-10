import { Check } from "lucide-react";

export function Steps({ at }: { at: 0 | 1 | 2 }) {
  return (
    <ol className="mb-8 grid grid-cols-3 gap-2 text-[12px] font-semibold">
      {["Email", "Phone", "Identity"].map((s, i) => (
        <li key={s}>
          <span className={`block h-1 rounded-full ${i <= at ? "bg-ink" : "bg-platinum"}`} />
          <span className={`mt-2 inline-flex items-center gap-1 ${i === at ? "text-ink" : "text-palladium"}`}>{i < at && <Check size={13} />}{s}</span>
        </li>
      ))}
    </ol>
  );
}
