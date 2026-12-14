"use client";
import { useEffect, useState } from "react";

// Time left on a lot. Days and hours when far out, a running clock in the last day.
export function Countdown({ endsAt, className = "" }: { endsAt: string; className?: string }) {
  const end = new Date(endsAt).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, end - (now ?? end - 1));
  const s = Math.floor(left / 1000);
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  const text = now == null ? "" : left === 0 ? "Ended" : d > 0 ? `${d}d ${p(h)}h` : `${p(h)}:${p(m)}:${p(sec)}`;
  return <span className={`code ${d === 0 && now != null && left > 0 ? "text-depart" : ""} ${className}`} suppressHydrationWarning>{text || " "}</span>;
}
