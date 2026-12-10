"use client";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeftRight, Check, ChevronLeft, Minus, Plus, X, Plane, PawPrint } from "lucide-react";
import { AIRPORTS } from "@/lib/airports";
import { CATEGORIES } from "@/lib/catalog";
import { Photo } from "@/components/Photo";
import { submitRfq } from "./actions";

type TripType = "one_way" | "round_trip" | "multi_leg";
type Leg = { from: string; to: string; date: string; time: string };
type Draft = { trip: TripType; legs: Leg[]; pax: number; category: string; aircraft: string; bags: Record<string, number>; pets: boolean; notes: string };
type AircraftInfo = { slug: string; name: string; seats: number; category: string; photo: string | null; sample: boolean } | null;

const KEY = "exjet_book_draft";
const BAGS = ["Carry on", "Checked", "Golf bags", "Skis", "Oversize"];
const blank = (): Leg => ({ from: "", to: "", date: "", time: "" });
const STEPS = ["Trip", "Aircraft", "Passengers", "Review"];

export function BookFlow({ initial, aircraft, account, resume }: {
  initial: { trip: TripType; pax: number; category: string; legs: Leg[] };
  aircraft: AircraftInfo;
  account: { signedIn: boolean; nextStep: string | null; email: string | null };
  resume: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [d, setD] = useState<Draft>(() => {
    const legs = initial.legs.length ? initial.legs : [blank()];
    if (initial.trip !== "one_way" && legs.length < 2) legs.push(initial.trip === "round_trip" ? { ...blank(), from: legs[0].to, to: legs[0].from } : blank());
    return { trip: initial.trip, legs, pax: initial.pax, category: initial.category, aircraft: aircraft?.slug ?? "", bags: { "Carry on": initial.pax, Checked: 0 }, pets: false, notes: "" };
  });

  // Coming back from sign in or verification: restore the saved request.
  useEffect(() => {
    if (!resume) return;
    try { const saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved?.legs) { setD(saved); setStep(3); } } catch { /* ignore */ }
  }, [resume]);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } }, [d]);

  const today = new Date().toISOString().slice(0, 10);
  const up = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const setLeg = (i: number, k: keyof Leg, v: string) =>
    setD((x) => {
      const legs = x.legs.map((l, j) => (j === i ? { ...l, [k]: k === "from" || k === "to" ? v.toUpperCase().slice(0, 4) : v } : l));
      if (x.trip === "round_trip" && i === 0 && legs[1]) legs[1] = { ...legs[1], from: legs[0].to, to: legs[0].from };
      return { ...x, legs };
    });
  const setTrip = (trip: TripType) =>
    setD((x) => {
      let legs = x.legs.slice();
      if (trip === "one_way") legs = legs.slice(0, 1);
      if (trip === "round_trip") legs = [legs[0], { ...(legs[1] ?? blank()), from: legs[0].to, to: legs[0].from }];
      if (trip === "multi_leg" && legs.length < 2) legs.push({ ...blank(), from: legs[0].to });
      return { ...x, trip, legs };
    });

  const tripError = useMemo(() => {
    for (const [i, l] of d.legs.entries()) {
      if (!/^[A-Z0-9]{3,4}$/.test(l.from) || !/^[A-Z0-9]{3,4}$/.test(l.to)) return `Add airport codes for leg ${i + 1}, for example KDAL.`;
      if (l.from === l.to) return `Leg ${i + 1} departs and arrives at the same airport.`;
      if (!l.date) return `Pick a date for leg ${i + 1}.`;
      if (l.date < today) return `Leg ${i + 1} is in the past.`;
      if (i > 0 && l.date < d.legs[i - 1].date) return `Leg ${i + 1} is before leg ${i}.`;
    }
    return "";
  }, [d.legs, today]);

  function next() {
    if (step === 0 && tripError) return setError(tripError);
    if (step === 1 && !d.aircraft && !d.category) return setError("Pick a category, or choose any size and our desk will suggest one.");
    if (step === 2 && aircraft && d.aircraft && d.pax > aircraft.seats) return setError(`The ${aircraft.name} seats up to ${aircraft.seats}.`);
    setError("");
    setStep((s) => Math.min(3, s + 1));
  }

  function send() {
    setError("");
    start(async () => {
      const res = await submitRfq({ ...d, category: d.category === "any" ? "" : d.category });
      if (res && !res.ok) {
        setError(res.error);
        if (res.next) router.push(res.next);
      } else {
        try { localStorage.removeItem(KEY); } catch { /* ignore */ }
      }
    });
  }

  const catName = d.category === "any" || !d.category ? "Any size, desk recommends" : CATEGORIES.find((c) => c.slug === d.category)?.name;

  return (
    <div className="mt-6">
      <datalist id="airports">{AIRPORTS.map((a) => <option key={a.code} value={a.code}>{a.name}, {a.city}</option>)}</datalist>

      <ol className="grid grid-cols-4 gap-2" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" disabled={i > step} onClick={() => setStep(i)} className="w-full text-left">
              <span className={`block h-1 rounded-full ${i <= step ? "bg-ink" : "bg-platinum"}`} />
              <span className={`mt-2 block text-[12px] font-semibold ${i === step ? "text-ink" : "text-palladium"}`}>{i + 1}. {s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="card mt-6 p-5 md:p-7">
        {step === 0 && (
          <div>
            <h2 className="h3">Where are you flying?</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {(["one_way", "round_trip", "multi_leg"] as TripType[]).map((t) => (
                <button key={t} type="button" onClick={() => setTrip(t)} className={`chip ${d.trip === t ? "chip-on" : ""}`}>
                  {t === "one_way" ? "One way" : t === "round_trip" ? "Round trip" : "Multi leg"}
                </button>
              ))}
            </div>
            <div className="mt-5 space-y-5">
              {d.legs.map((l, i) => {
                const isReturn = d.trip === "round_trip" && i === 1;
                return (
                  <fieldset key={i} className="rounded-2xl bg-mist p-4">
                    <legend className="sr-only">Leg {i + 1}</legend>
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-[13px] font-semibold">{d.trip === "round_trip" ? (isReturn ? "Return" : "Outbound") : `Leg ${i + 1}`}</p>
                      {d.trip === "multi_leg" && d.legs.length > 2 && (
                        <button type="button" aria-label={`Remove leg ${i + 1}`} onClick={() => up({ legs: d.legs.filter((_, j) => j !== i) })} className="text-palladium hover:text-ink"><X size={16} /></button>
                      )}
                    </div>
                    {isReturn ? (
                      <p className="mb-3 text-[15px] font-semibold">{l.from || "Destination"} to {l.to || "Origin"}</p>
                    ) : (
                      <div className="mb-3 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                        <label><span className="label">From</span><input className="field font-semibold" list="airports" placeholder="KDAL" value={l.from} onChange={(e) => setLeg(i, "from", e.target.value)} /></label>
                        <button type="button" aria-label="Swap" className="mb-3 text-palladium hover:text-ink" onClick={() => { setLeg(i, "from", l.to); setLeg(i, "to", l.from); }}><ArrowLeftRight size={18} /></button>
                        <label><span className="label">To</span><input className="field font-semibold" list="airports" placeholder="KTEB" value={l.to} onChange={(e) => setLeg(i, "to", e.target.value)} /></label>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <label><span className="label">Date</span><input type="date" min={i ? d.legs[i - 1].date || today : today} className="field" value={l.date} onChange={(e) => setLeg(i, "date", e.target.value)} /></label>
                      <label><span className="label">Time (local, optional)</span><input type="time" className="field" value={l.time} onChange={(e) => setLeg(i, "time", e.target.value)} /></label>
                    </div>
                  </fieldset>
                );
              })}
              {d.trip === "multi_leg" && d.legs.length < 8 && (
                <button type="button" className="btn-secondary btn-sm" onClick={() => up({ legs: [...d.legs, { ...blank(), from: d.legs[d.legs.length - 1].to }] })}><Plus size={15} /> Add leg</button>
              )}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="h3">Which aircraft?</h2>
            {aircraft && d.aircraft ? (
              <div className="mt-4 flex items-center gap-4 rounded-2xl ring-1 ring-silver p-3">
                <div className="w-32 shrink-0 overflow-hidden rounded-xl"><Photo src={aircraft.photo} alt={aircraft.name} label="Exterior" /></div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{aircraft.name}</p>
                  <p className="muted text-[14px]">Up to {aircraft.seats} passengers{aircraft.sample ? " · sample listing" : ""}</p>
                  <p className="muted mt-1 text-[13px]">We will also quote similar aircraft in case this one is unavailable.</p>
                </div>
                <button type="button" className="btn-ghost btn-sm" onClick={() => up({ aircraft: "" })}>Change</button>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[{ slug: "any", name: "Any size", seats: "Desk recommends", bestFor: "Best value aircraft for your trip" }, ...CATEGORIES].map((c) => (
                  <button key={c.slug} type="button" onClick={() => up({ category: c.slug })}
                    className={`rounded-2xl p-4 text-left ring-1 transition ${d.category === c.slug ? "ring-2 ring-ink" : "ring-silver hover:ring-ink"}`}>
                    <div className="flex items-center justify-between"><p className="font-semibold">{c.name}</p>{d.category === c.slug && <Check size={18} />}</div>
                    <p className="muted text-[13px]">{c.seats}</p>
                    <p className="muted mt-1 text-[13px]">{c.bestFor}</p>
                  </button>
                ))}
              </div>
            )}
            <p className="muted mt-4 text-[13px]">Prefer to browse jets first? <Link href="/search" className="font-semibold text-ink underline">Search the marketplace</Link>.</p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div><h2 className="h3">Passengers</h2><p className="muted text-[14px]">Every passenger is listed on the operator's manifest before departure.</p></div>
              <div className="flex items-center gap-2 rounded-full ring-1 ring-silver p-1">
                <button type="button" aria-label="Fewer passengers" className="grid h-9 w-9 place-items-center rounded-full hover:bg-mist" onClick={() => up({ pax: Math.max(1, d.pax - 1) })}><Minus size={16} /></button>
                <span className="w-8 text-center font-semibold">{d.pax}</span>
                <button type="button" aria-label="More passengers" className="grid h-9 w-9 place-items-center rounded-full hover:bg-mist" onClick={() => up({ pax: Math.min(50, d.pax + 1) })}><Plus size={16} /></button>
              </div>
            </div>
            <div>
              <h3 className="font-semibold">Luggage</h3>
              <ul className="mt-2 divide-y divide-platinum">
                {BAGS.map((b) => (
                  <li key={b} className="flex items-center justify-between py-2.5">
                    <span className="text-[15px]">{b}</span>
                    <span className="flex items-center gap-2">
                      <button type="button" aria-label={`Fewer ${b}`} className="grid h-8 w-8 place-items-center rounded-full ring-1 ring-silver" onClick={() => up({ bags: { ...d.bags, [b]: Math.max(0, (d.bags[b] ?? 0) - 1) } })}><Minus size={14} /></button>
                      <span className="w-6 text-center font-semibold">{d.bags[b] ?? 0}</span>
                      <button type="button" aria-label={`More ${b}`} className="grid h-8 w-8 place-items-center rounded-full ring-1 ring-silver" onClick={() => up({ bags: { ...d.bags, [b]: Math.min(40, (d.bags[b] ?? 0) + 1) } })}><Plus size={14} /></button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <label className="flex items-center gap-3 rounded-2xl ring-1 ring-silver p-4">
              <input type="checkbox" className="h-5 w-5 accent-black" checked={d.pets} onChange={(e) => up({ pets: e.target.checked })} />
              <PawPrint size={18} /> <span className="text-[15px]">Traveling with a pet</span>
            </label>
            <label className="block"><span className="label">Notes for the desk (optional)</span>
              <textarea className="field" rows={3} maxLength={2000} placeholder="Catering, ground transport, special requests" value={d.notes} onChange={(e) => up({ notes: e.target.value })} />
            </label>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="h3">Review and send</h2>
            <dl className="mt-4 divide-y divide-platinum text-[15px]">
              <div className="flex justify-between gap-4 py-3"><dt className="muted">Trip</dt><dd className="text-right font-medium">{d.trip === "one_way" ? "One way" : d.trip === "round_trip" ? "Round trip" : "Multi leg"}</dd></div>
              {d.legs.map((l, i) => (
                <div key={i} className="flex justify-between gap-4 py-3"><dt className="muted">Leg {i + 1}</dt><dd className="text-right font-medium"><Plane size={14} className="mr-1 inline" />{l.from} to {l.to}, {l.date}{l.time ? ` at ${l.time}` : ""}</dd></div>
              ))}
              <div className="flex justify-between gap-4 py-3"><dt className="muted">Aircraft</dt><dd className="text-right font-medium">{aircraft && d.aircraft ? aircraft.name : catName}</dd></div>
              <div className="flex justify-between gap-4 py-3"><dt className="muted">Passengers</dt><dd className="text-right font-medium">{d.pax}</dd></div>
              <div className="flex justify-between gap-4 py-3"><dt className="muted">Luggage</dt><dd className="text-right font-medium">{Object.entries(d.bags).filter(([, n]) => n).map(([k, n]) => `${n} ${k.toLowerCase()}`).join(", ") || "None"}{d.pets ? ", pet" : ""}</dd></div>
            </dl>
            <div className="mt-5 rounded-xl bg-mist p-4 text-[13px] leading-relaxed text-charcoal">
              Sending a request is free and does not book a flight. EXJET is a marketplace booking platform, not an air carrier. Each flight is operated by the certificated operator named in your quote, which holds operational control. You book only when you accept a quote and sign the operator's contract. Cancellation follows that contract.
            </div>
            {!account.signedIn && <p className="mt-4 text-[14px]">You will sign in or create an account next. Your trip is saved on this device.</p>}
            {account.signedIn && account.nextStep && <p className="mt-4 text-[14px]">One more step: finish verifying your account. Your trip is saved on this device.</p>}
          </div>
        )}

        {error && <p role="alert" className="mt-4 text-[14px] font-medium text-bad">{error}</p>}

        <div className="mt-7 flex items-center justify-between gap-3">
          {step > 0 ? <button type="button" className="btn-ghost" onClick={() => { setError(""); setStep(step - 1); }}><ChevronLeft size={16} /> Back</button> : <span />}
          {step < 3 ? (
            <button type="button" className="btn-primary" onClick={next}>Continue</button>
          ) : (
            <button type="button" className="btn-primary" disabled={pending} onClick={send}>
              {pending ? "Sending" : !account.signedIn ? "Sign in to send" : account.nextStep ? "Verify to send" : "Send request"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
