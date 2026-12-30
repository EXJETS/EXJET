"use client";
import { CONCIERGE_SHOWN } from "@/lib/site-services";
import { FET_US } from "@/lib/member-savings";
import { useEffect, useMemo, useState, useTransition } from "react";
import { parseBags } from "@/lib/bags";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, ChevronDown, ChevronLeft, Circle, Gauge, Luggage, MapPin, Minus, PawPrint, Plus, ShieldCheck, X, Utensils, Wifi, UserRound, Sparkles, Info, Pencil, Truck, FileCheck2, Bus, Building2, Paintbrush, Thermometer, TriangleAlert } from "@/components/icons";
import { CarryOn, SkiGear, GolfBag, OversizeItem } from "@/components/icons";
import { CabinSeat, JetArrival, JetCargo, JetChauffeur, JetDeparture } from "@/components/icons";
import { CATEGORIES, deskFor, type CategorySlug } from "@/lib/catalog";
import { CLASS_SPECS, INTL_EST_NOTE, INTL_ROUND_TRIP, flightHoursAt, hoursLabel, legEstimates, rateLabel, tripEstimate, usd } from "@/lib/pricing";
import { ADDONS_BY_SERVICE, classesFor, type ServiceKind } from "@/lib/services";
import { findAirport } from "@/lib/airports";
import { fitCargo, fitGroup } from "@/lib/fit";
import { AirportField } from "@/components/AirportField";
import { RouteMap } from "@/components/RouteMap";
import { JetArt } from "@/components/JetArt";
import { FitImg } from "@/components/FitImg";
import { submitRfq } from "./actions";
import { Iata, RoutePair } from "@/components/Iata";
import { BROKER_SHORT, SINGLE_ENTITY } from "@/lib/legal";
import { usToday } from "@/lib/today";
import { BUNDLE_PARTS } from "@/lib/concierge";
import { BedDouble, KeyRound } from "@/components/icons";

type TripType = "one_way" | "round_trip" | "multi_leg";
type Leg = { from: string; to: string; date: string; time: string };
type Cargo = { weightLb: number; pieces: number; length: number; width: number; height: number; commodity: string; dg: boolean; temp: boolean };
type Draft = {
  service: ServiceKind; trip: TripType; legs: Leg[]; pax: number; category: string; types: string[]; aircraft: string;
  bags: Record<string, number>; pets: boolean; addons: string[]; bundle?: string[]; notes: string; cargo: Cargo;
};
const blankCargo = (): Cargo => ({ weightLb: 0, pieces: 1, length: 0, width: 0, height: 0, commodity: "", dg: false, temp: false });
type AircraftInfo = { slug: string; name: string; seats: number; category: string; photo: string | null; sample: boolean } | null;

const KEY = "exjet_book_draft_v3";
// Bag keys are stored as is on the request, so keep them stable. Labels and hints are display only.
const BAGS: { key: string; label: string; hint: string; Icon: typeof Luggage }[] = [
  { key: "Carry on", label: "Carry on bags", hint: "Cabin bag or briefcase, stays with you", Icon: CarryOn },
  { key: "Checked", label: "Checked bags", hint: "Suitcase in the baggage hold", Icon: Luggage },
  { key: "Ski gear", label: "Ski gear", hint: "Ski or snowboard bag, boots bag counts as one", Icon: SkiGear },
  { key: "Golf bags", label: "Golf bags", hint: "Travel case with clubs", Icon: GolfBag },
  { key: "Oversize", label: "Other oversize", hint: "Bikes, cases, anything over 62 in", Icon: OversizeItem },
];
const bagLabel = (k: string) => BAGS.find((b) => b.key === k)?.label.toLowerCase() ?? k.toLowerCase();
const ADDON_ICONS: Record<string, typeof Utensils> = {
  catering: Utensils, car_departure: JetChauffeur, car_arrival: JetChauffeur, flight_attendant: UserRound, wifi: Wifi,
  ground_transport: Bus, private_terminal: Building2, custom_branding: Paintbrush,
  pickup: Truck, delivery: Truck, customs: FileCheck2, onboard_courier: UserRound, insurance: ShieldCheck,
};
// Jet charter follows the website wireframe (Dec 20 2026): Search, Category, Passengers, then the
// RFQ submitted page. Passengers is the last screen here and sends the request.
const STEPS_BY: Record<ServiceKind, string[]> = { jet: ["Search", "Category", "Passengers", "RFQ submitted"], airliner: ["Trip", "Airliner", "Group", "Review"], cargo: ["Route", "Freighter", "Shipment", "Review"] };
// Where each screen of the request sits on the six step journey.
const blank = (): Leg => ({ from: "", to: "", date: "", time: "" });
const TRIP_LABEL: Record<TripType, string> = { one_way: "One way", round_trip: "Round trip", multi_leg: "Multi leg" };

export function BookFlow({ initial, aircraft, account, resume }: {
  initial: { service: ServiceKind; trip: TripType; pax: number; category: string; legs: Leg[]; bags?: string; cargo?: Partial<Cargo> };
  aircraft: AircraftInfo;
  account: { signedIn: boolean; nextStep: string | null; email: string | null; approval?: "pending" | "approved" | "declined" | null };
  resume: boolean;
}) {
  const router = useRouter();
  const today = usToday();
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [summaryOpen, setSummaryOpen] = useState(false);
  // A category from the URL is used only if it is a real class, so a bad link cannot break the passenger step.
  const initCategory = initial.service === "jet" && initial.category && initial.category !== "any" && !(initial.category in CLASS_SPECS) ? "" : initial.category;
  const [d, setD] = useState<Draft>(() => {
    const legs = initial.legs.length ? initial.legs : [blank()];
    if (initial.trip === "round_trip" && legs.length < 2) legs.push({ ...blank(), from: legs[0].to, to: legs[0].from });
    if (initial.trip === "multi_leg" && legs.length < 2) legs.push({ ...blank(), from: legs[0].to });
    return {
      service: initial.service, cargo: { ...blankCargo(), ...(initial.cargo ?? {}) }, trip: initial.trip, legs, pax: initial.service === "cargo" ? 1 : initial.pax, category: aircraft?.category ?? initCategory, types: [], aircraft: aircraft?.slug ?? "",
      bags: parseBags(initial.bags) ?? {}, pets: false, addons: [], notes: "",
    };
  });

  const routeError = useMemo(() => {
    for (const [i, l] of d.legs.entries()) {
      const n = d.legs.length > 1 ? ` for flight ${i + 1}` : "";
      if (!/^[A-Z0-9]{3,4}$/.test(l.from) || !/^[A-Z0-9]{3,4}$/.test(l.to)) return `Add the departure and arrival airports${n}.`;
      if (l.from === l.to) return `Departure and arrival are the same airport${n}.`;
      if (!l.date) return `Pick a date${n}.`;
      if (l.date < today) return `The date${n} is in the past.`;
      if (i > 0 && l.date < d.legs[i - 1].date) return `Flight ${i + 1} is before flight ${i}.`;
    }
    return "";
  }, [d.legs, today]);

  // Bags picked in the search panel arrive ready; the step still lets them change.
  const [bagsChosen, setBagsChosen] = useState(() => parseBags(initial.bags) != null);
  const [step, setStep] = useState(() => (initial.legs.length && !routeError ? (aircraft || (initial.service === "jet" && initCategory) ? 2 : 1) : 0));

  useEffect(() => {
    if (!resume) return;
    try { const saved = JSON.parse(localStorage.getItem(KEY) || "null"); if (saved?.legs) { setD(saved); setBagsChosen(true); setStep(saved.service === "jet" ? 2 : 3); } } catch { /* ignore */ }
  }, [resume]);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } }, [d]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  const up = (patch: Partial<Draft>) => setD((x) => ({ ...x, ...patch }));
  const setLeg = (i: number, patch: Partial<Leg>) => setD((x) => {
    const legs = x.legs.map((l, j) => (j === i ? { ...l, ...patch } : l));
    if (x.trip === "round_trip" && i === 0 && legs[1]) legs[1] = { ...legs[1], from: legs[0].to, to: legs[0].from };
    return { ...x, legs };
  });
  const setTrip = (trip: TripType) => setD((x) => {
    let legs = x.legs.slice();
    if (trip === "one_way") legs = legs.slice(0, 1);
    if (trip === "round_trip") legs = [legs[0], { ...(legs[1] ?? blank()), from: legs[0].to, to: legs[0].from }];
    if (trip === "multi_leg" && legs.length < 2) legs.push({ ...blank(), from: legs[0].to });
    return { ...x, trip, legs };
  });

  const svc = d.service;
  const bagTotal = Object.values(d.bags).reduce((a, n) => a + (n || 0), 0);
  const STEPS = STEPS_BY[svc];
  // Only the classes that fit the group or the shipment, best fit first; all of them when nothing is known yet.
  const bagSum = Object.values(d.bags).reduce((a, b) => a + b, 0);
  const svcFit = svc === "airliner" ? fitGroup(d.pax, bagSum, d.legs.filter((l) => l.from && l.to))
    : svc === "cargo" && d.cargo.weightLb > 0 ? fitCargo({ weightLb: d.cargo.weightLb, pieces: d.cargo.pieces, l: d.cargo.length, w: d.cargo.width, h: d.cargo.height, volumeCuft: 0, dg: d.cargo.dg }, d.legs.filter((l) => l.from && l.to)) : null;
  const svcClasses = classesFor(svc).filter((c) => !svcFit || !svcFit.classes.length || svcFit.classes.includes(c.slug));
  const svcClass = svcClasses.find((c) => c.slug === d.category);
  const cls = (svc === "jet" && d.category && d.category in CLASS_SPECS ? d.category : "") as CategorySlug | "";
  const otherHours = svc !== "jet" ? flightHoursAt(d.legs, svcClass?.cruiseKts ?? 460) : null;
  const est = tripEstimate(d.legs, cls);
  const legEst = legEstimates(d.legs, cls || "super-midsize");
  const totalNm = legEst.every((e) => e.nm !== null) ? legEst.reduce((s, e) => s + (e.nm ?? 0), 0) : null;
  const longest = Math.max(0, ...legEst.map((e) => (e.nm ?? 0) * 1.08));

  // The last screen sends the request: Passengers for jet charter, Review for the others.
  const last = svc === "jet" ? 2 : 3;
  function stepError(): string {
    if (step === 0 && routeError) return routeError;
    if (step === 1 && !d.aircraft && !d.category) return "Choose an aircraft class, or let our desk recommend one.";
    if (step === 2 && aircraft && d.aircraft && aircraft.seats > 0 && d.pax > aircraft.seats) return `The ${aircraft.name} seats up to ${aircraft.seats}.`;
    if (step === 2 && cls && d.pax > CLASS_SPECS[cls].maxSeats) return `${CATEGORIES.find((c) => c.slug === cls)?.name} jets seat up to ${CLASS_SPECS[cls].maxSeats}. Pick a larger class.`;
    if (step === 2 && svc === "airliner" && svcClass?.seats && d.pax > svcClass.seats) return `A ${svcClass.name.toLowerCase()} seats up to about ${svcClass.seats}. Pick a larger class.`;
    if (step === 2 && svc !== "cargo" && !bagsChosen) return "Choose your bags, or pick No bags.";
    if (step === 2 && svc === "cargo") {
      if (!d.cargo.weightLb) return "Add the total weight of the shipment.";
      if (!d.cargo.commodity.trim()) return "Say what the cargo is so operators can quote it.";
      if (svcClass?.payloadLb && d.cargo.weightLb > svcClass.payloadLb) return `A ${svcClass.name.toLowerCase()} carries up to about ${svcClass.payloadLb.toLocaleString()} lb. Pick a larger class.`;
    }
    return "";
  }

  function next() {
    const e = stepError();
    if (e) return setError(e);
    setError("");
    setStep((s) => Math.min(last, s + 1));
  }

  function send() {
    const e = stepError();
    if (e) return setError(e);
    setError("");
    start(async () => {
      const res = await submitRfq({ ...d, category: d.category === "any" ? "" : d.category, pax: svc === "cargo" ? 0 : d.pax });
      if (res && !res.ok) {
        setError(res.error);
        if (res.next) router.push(res.next);
      } else {
        try { localStorage.removeItem(KEY); } catch { /* ignore */ }
      }
    });
  }

  const className = d.aircraft && aircraft ? aircraft.name : d.category === "any" ? "Desk recommends" : (svc === "jet" ? CATEGORIES.find((c) => c.slug === d.category)?.short : svcClass?.name) ?? "Not chosen";
  const cargoLine = `${d.cargo.weightLb ? d.cargo.weightLb.toLocaleString() + " lb" : "Weight not set"} · ${d.cargo.pieces} ${d.cargo.pieces === 1 ? "piece" : "pieces"}`;
  const held = account.signedIn && !account.nextStep?.startsWith("/verify") && (account.approval === "pending" || account.approval === "declined");
  const cta = step < last ? "Continue" : pending ? "Sending" : !account.signedIn ? (svc === "jet" ? "Sign in to submit RFQ" : "Sign in to send request") : held ? (account.approval === "declined" ? "Not approved for requests" : "Waiting for approval") : account.nextStep ? "Confirm codes to send" : svc === "jet" ? "Submit RFQ" : "Send request";

  const addonList = ADDONS_BY_SERVICE[svc];
  const sendNotes = (
    <>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {[
                  [ShieldCheck, svc === "jet" ? "Part 135 operators only" : "Certificated operators only", "Each quote names the operator holding operational control."],
                  [Info, "No charge to request", "You book only when you accept a quote and sign."],
                  [ShieldCheck, "Verified accounts", "Email, phone and ID checks protect every trip."],
                ].map(([Icon, t, s]) => {
                  const I = Icon as typeof ShieldCheck;
                  return <div key={t as string} className="rounded-lg border border-line p-3"><I size={16} /><p className="mt-2 text-[13px] font-medium">{t as string}</p><p className="muted text-[12px]">{s as string}</p></div>;
                })}
              </div>
              <p className="muted mt-4 text-[12px] leading-relaxed">{BROKER_SHORT} {SINGLE_ENTITY} Cancellation follows the charter agreement shown before you accept. By submitting you agree to the <Link href="/legal/terms" className="underline">Terms</Link> and <Link href="/legal/privacy" className="underline">Privacy policy</Link>.</p>
              {!account.signedIn && <p className="mt-3 text-[14px]">You&apos;ll log in or create an account next. Your request is saved on this device.</p>}
              {account.signedIn && account.nextStep?.startsWith("/verify") && <p className="mt-3 text-[14px]">One more step: confirm the codes sent to your email and phone. Your request is saved on this device.</p>}
              {held && (
                <div className="mt-4 rounded-lg border border-[#ecd9ad] bg-[#fbf3e3] p-4 text-[14px] text-charcoal" role="status">
                  <p className="font-semibold text-warn">{account.approval === "declined" ? "This account was not approved for requests" : "Your account is under review"}</p>
                  <p className="mt-1">{account.approval === "declined" ? "Message the EXJET desk if you think this is a mistake." : "EXJET approves every account before its first request. Your trip is saved on this device, so you can send it the moment you are approved."}</p>
                  <Link href="/account/status" className="mt-2 inline-block font-medium underline underline-offset-4">See account status</Link>
                </div>
              )}
    </>
  );
  const AddOns = () => (
    <div className="card p-4">
      <p className="font-medium">Add ons</p>
      <p className="muted text-[13px]">Priced by the operator and shown on your quote.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {addonList.map(({ id, label, note }) => {
          const sel = d.addons.includes(id);
          const Icon = ADDON_ICONS[id] ?? Check;
          return (
            <button key={id} type="button" onClick={() => up({ addons: sel ? d.addons.filter((x) => x !== id) : [...d.addons, id] })}
              className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${sel ? "border-ink bg-mist" : "border-line hover:border-silver"}`}>
              <Icon size={16} className="mt-0.5" />
              <span className="flex-1"><span className="block text-[14px] font-medium">{label}</span><span className="muted block text-[12px]">{note}</span></span>
              <span className={`grid h-4 w-4 place-items-center rounded border ${sel ? "border-ink bg-ink text-white" : "border-silver"}`}>{sel && <Check size={11} />}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  // Trip bundle (Dec 24 2026, EXJET: "add bundle"): the hotel, rental car and chauffeur ride on the
  // same request. The desk arranges each part and quotes it with its own price and terms.
  const BUNDLE_ICONS: Record<string, typeof Check> = { hotel: BedDouble, car: KeyRound, chauffeur: JetChauffeur };
  const bundle = d.bundle ?? [];
  const Bundle = () => (
    <div className="card p-4 x-bdl">
      <p className="font-medium">Add to this trip</p>
      <p className="muted text-[13px]">Trip bundle. Arranged by the same desk, timed to the flight, each part quoted on its own.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {BUNDLE_PARTS.map(({ id, label, note }) => {
          const sel = bundle.includes(id);
          const Icon = BUNDLE_ICONS[id] ?? Check;
          return (
            <button key={id} type="button" onClick={() => up({ bundle: sel ? bundle.filter((x) => x !== id) : [...bundle, id] })}
              className={`flex items-start gap-3 rounded-lg border p-3 text-left transition ${sel ? "border-ink bg-mist" : "border-line hover:border-silver"}`}>
              <Icon size={16} className="mt-0.5" />
              <span className="flex-1"><span className="block text-[14px] font-medium">{label}</span><span className="muted block text-[12px]">{note}</span></span>
              <span className={`grid h-4 w-4 place-items-center rounded border ${sel ? "border-ink bg-ink text-white" : "border-silver"}`}>{sel && <Check size={11} />}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const summary = (
    <div className="card overflow-hidden e-bksum">
      <p className="e-bkst">Your trip</p>
      <RouteMap legs={d.legs.filter((l) => l.from && l.to)} className="h-44 w-full border-b border-line" />
      <div className="p-4">
        <ol className="space-y-3">
          {d.legs.map((l, i) => {
            const a = findAirport(l.from), b = findAirport(l.to), e = legEst[i];
            return (
              <li key={i} className="grid grid-cols-[16px_1fr] gap-x-3">
                <span className="flex flex-col items-center pt-1"><Circle size={10} /><span className="my-1 w-px flex-1 bg-silver" /><MapPin size={12} /></span>
                <div className="min-w-0 text-[13px]">
                  <p className="truncate"><Iata code={l.from} /> <span className="muted">{a?.name ?? ""}</span></p>
                  <p className="muted my-1 text-[12px]">{l.date ? new Date(l.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) : "Date not set"}{l.time ? ` · ${l.time}` : ""}{e?.hours ? ` · ${hoursLabel(e.hours)}` : ""}</p>
                  <p className="truncate"><Iata code={l.to} /> <span className="muted">{b?.name ?? ""}</span></p>
                </div>
              </li>
            );
          })}
        </ol>
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-[13px]">
          <Row k="Trip" v={TRIP_LABEL[d.trip]} />
          {totalNm !== null && <Row k="Distance" v={<span className="code">{Math.round(totalNm).toLocaleString()} nm</span>} />}
          {svc === "cargo" ? <Row k="Shipment" v={cargoLine} /> : <Row k="Passengers" v={String(d.pax)} />}
          <Row k={svc === "cargo" ? "Freighter" : "Aircraft"} v={className} />
          {d.types.length > 0 && <Row k="Preferred types" v={d.types.join(", ")} />}
          {d.addons.length > 0 && <Row k="Add ons" v={`${d.addons.length} selected`} />}
          {bundle.length > 0 && <Row k="Trip bundle" v={bundle.map((b) => BUNDLE_PARTS.find((x) => x.id === b)?.label ?? b).join(", ")} />}
          <Row k="Sent to" v={deskFor(svc).email} />
        </dl>
        <div className="mt-4 rounded-lg bg-mist p-3">
          {svc !== "jet" ? (
            <>
              <div className="flex items-baseline justify-between"><span className="text-[13px] font-medium">Price</span><span className="text-[15px] font-semibold">Quote on request</span></div>
              {otherHours ? <div className="mt-1.5 flex justify-between text-[12px] text-graphite"><span>Estimated flight time</span><span className="code">{hoursLabel(otherHours)}</span></div> : null}
            </>
          ) : est.total ? (
            <>
              <div className="flex items-baseline justify-between"><span className="text-[13px] font-medium">Estimated total</span><span className="code text-[18px] font-semibold">{usd(est.total)}</span></div>
              <div className="mt-1.5 space-y-1 text-[12px] text-graphite">
                <div className="flex justify-between"><span>{est.roundTrip ? `${hoursLabel(est.hours)} flight time + ${hoursLabel(est.returnHours)} return leg at 25% off` : `${hoursLabel(est.hours)} flight time`}</span><span className="code">{usd(est.base)}</span></div>
                {est.roundTrip && <p className="text-[11px] leading-snug">{INTL_ROUND_TRIP} {INTL_EST_NOTE}</p>}
                {est.taxed ? <div className="flex justify-between"><span>Federal excise tax 7.5%</span><span className="code">{usd(est.fet)}</span></div> : <div className="flex justify-between"><span>International per passenger tax</span><span>On the quote</span></div>}
              </div>
            </>
          ) : (
            <p className="text-[13px]"><span className="font-medium">{cls ? "Quote on request" : "Pick a class to see an estimate"}</span></p>
          )}
          <p className="mt-2 text-[11px] leading-snug text-graphite">{svc === "jet" ? "Estimate only, from starting hourly rates. " : ""}Operators quote the final all in price, including any positioning, fees and taxes.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="pb-28 lg:pb-0">
      {/* Progress: a white step bar with Back or Close on the left. */}
      <div className="e-steps">
        <div className="e-wrap" role="list" aria-label="Request steps">
          {step > 0 ? (
            <button type="button" className="e-stb" onClick={() => { setError(""); setStep(step - 1); }} aria-label="Back"><ChevronLeft size={18} /></button>
          ) : <Link href="/" className="e-stb" aria-label="Close"><X size={18} /></Link>}
          {STEPS.map((s2, k) => (
            <span key={s2} role="listitem" className={k < step ? "e-done" : k === step ? "e-on" : undefined} aria-current={k === step ? "step" : undefined}><b>{k < step ? "✓" : k + 1}</b><i>{s2}</i></span>
          ))}
        </div>
      </div>

      {/* Mobile summary */}
      <div className="e-bkm lg:hidden">
        <button type="button" onClick={() => setSummaryOpen(!summaryOpen)} className="e-wrap flex w-full items-center justify-between py-3 text-left">
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-medium">{d.legs.some((l) => l.from || l.to) ? d.legs.map((l) => `${l.from || "Where from"} → ${l.to || "Where to"}`).join(" · ") : "Your trip"}</span>
            <span className="muted block text-[12px]">{svc === "cargo" ? cargoLine : `${d.pax} ${d.pax === 1 ? "passenger" : "passengers"}`}{className === "Not chosen" ? "" : ` · ${className}`}{est.total ? ` · est. ${usd(est.total)}` : ""}</span>
          </span>
          <ChevronDown size={16} className={`transition ${summaryOpen ? "rotate-180" : ""}`} />
        </button>
        {summaryOpen && <div className="e-wrap pb-4">{summary}</div>}
      </div>

      <div className="e-wrap e-bk">
        <div className="min-w-0">
          {step === 0 && (
            <section>
              <h1 className="h2">Where are you flying?</h1>
              <p className="muted mt-1 text-[15px]">Route, dates and passengers. Operators reply with jets and quotes; times are local to each departure airport.</p>
              <div role="tablist" className="mt-5 inline-flex rounded-lg bg-mist p-0.5">
                {(Object.keys(TRIP_LABEL) as TripType[]).map((t) => (
                  <button key={t} type="button" role="tab" aria-selected={d.trip === t} onClick={() => setTrip(t)}
                    className={`h-8 rounded-md px-3 text-[13px] font-medium ${d.trip === t ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,.08)] ring-1 ring-line" : "text-graphite"}`}>{TRIP_LABEL[t]}</button>
                ))}
              </div>
              <div className="mt-5 space-y-3">
                {d.legs.map((l, i) => {
                  const isReturn = d.trip === "round_trip" && i === 1;
                  return (
                    <fieldset key={i} className="card overflow-hidden">
                      <legend className="sr-only">Flight {i + 1}</legend>
                      <div className="flex items-center justify-between border-b border-line bg-mist px-4 py-2">
                        <span className="eyebrow">{d.trip === "round_trip" ? (isReturn ? "Return" : "Outbound") : `Flight ${i + 1}`}</span>
                        {d.trip === "multi_leg" && d.legs.length > 2 && (
                          <button type="button" aria-label={`Remove flight ${i + 1}`} onClick={() => up({ legs: d.legs.filter((_, j) => j !== i) })} className="text-palladium hover:text-ink"><X size={14} /></button>
                        )}
                      </div>
                      {isReturn ? (
                        <p className="border-b border-line px-4 py-3"><RoutePair from={l.from} to={l.to} /></p>
                      ) : (
                        <div className="grid sm:grid-cols-2">
                          <AirportField label="From" placeholder="City or airport" value={l.from} onChange={(v) => setLeg(i, { from: v })} icon={<JetDeparture size={17} />} className="border-b border-line sm:border-r" />
                          <AirportField label="To" placeholder="City or airport" value={l.to} onChange={(v) => setLeg(i, { to: v })} icon={<JetArrival size={17} />} className="border-b border-line" />
                        </div>
                      )}
                      <div className="grid grid-cols-2">
                        <label className="border-r border-line px-4 py-2.5"><span className="block text-[11px] font-medium uppercase tracking-[0.06em] text-palladium">Date</span>
                          <input type="date" min={i ? d.legs[i - 1].date || today : today} className="w-full bg-transparent text-[15px] font-medium outline-none" value={l.date} onChange={(e) => setLeg(i, { date: e.target.value })} /></label>
                        <label className="px-4 py-2.5"><span className="block text-[11px] font-medium uppercase tracking-[0.06em] text-palladium">Time (optional)</span>
                          <input type="time" className="w-full bg-transparent text-[15px] font-medium outline-none" value={l.time} onChange={(e) => setLeg(i, { time: e.target.value })} /></label>
                      </div>
                    </fieldset>
                  );
                })}
                {d.trip === "multi_leg" && d.legs.length < 8 && (
                  <button type="button" className="btn-secondary w-full" onClick={() => up({ legs: [...d.legs, { ...blank(), from: d.legs[d.legs.length - 1].to }] })}><Plus size={14} /> Add another flight</button>
                )}
                {svc !== "cargo" && (
                  <div className="card flex items-center justify-between gap-4 p-4">
                    <div className="flex items-center gap-3"><CabinSeat size={18} aria-hidden /><div><p className="font-medium">Passengers</p><p className="muted text-[13px]">Adults and children over 2</p></div></div>
                    <Stepper value={d.pax} min={1} max={svc === "airliner" ? 500 : 50} label="passengers" onChange={(n) => up({ pax: n })} />
                  </div>
                )}
              </div>
            </section>
          )}

          {step === 1 && (
            <section>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h1 className="h2">{svc === "jet" ? "Choose a category" : svc === "airliner" ? "Choose your airliner" : "Choose your freighter"}</h1>
                  <p className="muted mt-1 text-[15px]">{svc === "jet" ? "Estimates use this trip's distance and starting hourly rates." : "Flight times use this trip's distance. Operators quote the price."}</p>
                </div>
                <button type="button" onClick={() => setStep(0)} className="btn-ghost btn-sm"><Pencil size={14} /> Edit route</button>
              </div>

              {aircraft && d.aircraft ? (
                <div className="card mt-5 flex flex-col gap-4 p-3 sm:flex-row sm:items-center">
                  <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg sm:w-48">
                    { }
                    {aircraft.photo ? <FitImg src={aircraft.photo} alt={aircraft.name} frame={16 / 10} /> : <JetArt category={aircraft.category as CategorySlug} type={aircraft.name} className="h-full" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow">Selected aircraft</p>
                    <p className="mt-1 font-semibold">{aircraft.name}</p>
                    <p className="muted text-[13px]">{aircraft.seats > 0 ? `Up to ${aircraft.seats} passengers` : "Seats to confirm with the operator"}{aircraft.sample ? " · sample listing" : ""}. We also quote similar aircraft in case it is unavailable.</p>
                  </div>
                  <button type="button" className="btn-secondary btn-sm" onClick={() => up({ aircraft: "" })}>Choose a class instead</button>
                </div>
              ) : svc !== "jet" ? (
                <ul className="mt-5 space-y-3">
                  {svcClasses.map((c) => {
                    const on = d.category === c.slug;
                    const hrs = flightHoursAt(d.legs, c.cruiseKts);
                    const tooSmall = svc === "airliner" && !!c.seats && d.pax > c.seats;
                    const stop = longest > c.rangeNm;
                    return (
                      <li key={c.slug}>
                        <button type="button" disabled={tooSmall} onClick={() => up({ category: c.slug, types: on ? d.types : [] })}
                          className={`card grid w-full grid-cols-[96px_1fr] gap-4 p-3 text-left transition sm:grid-cols-[150px_1fr_auto] sm:items-center ${on ? "border-ink! ring-1 ring-ink" : "card-hover"} ${tooSmall ? "cursor-not-allowed opacity-50" : ""}`}>
                          <JetArt kind={svc === "cargo" ? "freighter" : "airliner"} scale={c.scale} className="aspect-[16/10] rounded-lg" label={`${c.name} illustration`} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2"><p className="font-semibold">{c.name}</p>{svcFit?.best === c.slug && <span className="rounded bg-navy px-1.5 py-0.5 text-[11px] font-semibold text-white">Best fit</span>}{on && <Check size={16} />}</div>
                            <p className="muted truncate text-[13px]">{c.examples.join(", ")} or similar</p>
                            <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-graphite">
                              {c.seats ? <span className="inline-flex items-center gap-1"><CabinSeat size={13} /> Up to {c.seats}</span> : null}
                              {c.payloadLb ? <span className="inline-flex items-center gap-1"><JetCargo size={13} /> <span className="code">{c.payloadLb.toLocaleString()} lb</span></span> : null}
                              <span className="inline-flex items-center gap-1"><Gauge size={13} /> <span className="code">{c.rangeNm.toLocaleString()} nm</span></span>
                            </p>
                            {tooSmall && <p className="mt-1 text-[12px] font-medium text-bad">Seats up to about {c.seats}</p>}
                            {!tooSmall && stop && <p className="mt-1 text-[12px] font-medium text-warn">Likely needs a fuel stop on this route</p>}
                          </div>
                          <div className="col-span-2 flex items-center justify-between border-t border-line pt-2 sm:col-span-1 sm:block sm:border-0 sm:pt-0 sm:text-right">
                            <p className="text-[15px] font-semibold">Quote</p>
                            <p className="muted text-[12px]">{hrs ? `${hoursLabel(hrs)} flight` : "On request"}</p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                  <li>
                    <button type="button" onClick={() => up({ category: "any", types: [] })}
                      className={`card flex w-full items-center gap-4 p-4 text-left ${d.category === "any" ? "border-ink! ring-1 ring-ink" : "card-hover"}`}>
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-mist"><Sparkles size={16} /></span>
                      <span className="flex-1"><span className="block font-semibold">Let the desk recommend</span><span className="muted block text-[13px]">{svc === "cargo" ? "We match a freighter to your weight, dimensions and route." : "We match an airliner to your group size and route."}</span></span>
                      {d.category === "any" && <Check size={16} />}
                    </button>
                  </li>
                </ul>
              ) : null}
              {!(d.aircraft && aircraft) && svc !== "jet" && svcClass && (
                <div className="card mt-4 p-4">
                  <p className="font-medium">Preferred aircraft types <span className="muted font-normal">(optional)</span></p>
                  <p className="muted text-[13px]">Your request goes to every operator flying the types you pick. Leave blank to hear from all {svcClass.name.toLowerCase()} operators.</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {svcClass.types.map((t) => {
                      const sel = d.types.includes(t);
                      return <button key={t} type="button" onClick={() => up({ types: sel ? d.types.filter((x) => x !== t) : [...d.types, t] })} className={`chip ${sel ? "chip-on" : ""}`}>{sel && <Check size={13} />}{t}</button>;
                    })}
                  </div>
                </div>
              )}
              {svc === "jet" && !(d.aircraft && aircraft) && (
                <>
                  <ul className="mt-5 space-y-3">
                    {CATEGORIES.map((c) => {
                      const spec = CLASS_SPECS[c.slug];
                      const e = tripEstimate(d.legs, c.slug);
                      const tooSmall = d.pax > spec.maxSeats;
                      const stop = longest > spec.rangeNm;
                      const on = d.category === c.slug;
                      return (
                        <li key={c.slug}>
                          <button type="button" disabled={tooSmall} onClick={() => up({ category: c.slug, types: on ? d.types : [] })}
                            className={`card grid w-full grid-cols-[96px_1fr] gap-4 p-3 text-left transition sm:grid-cols-[150px_1fr_auto] sm:items-center ${on ? "border-ink! ring-1 ring-ink" : "card-hover"} ${tooSmall ? "cursor-not-allowed opacity-50" : ""}`}>
                            <div className="relative aspect-[16/10] overflow-hidden rounded-lg">
                              { }
                              {spec.photo ? <FitImg src={spec.photo} alt={`${c.short} example`} frame={16 / 10} /> : <JetArt category={c.slug} className="h-full" />}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2"><p className="font-semibold">{c.short}</p>{on && <Check size={16} />}</div>
                              <p className="muted truncate text-[13px]">{c.types.slice(0, 3).join(", ")} or similar</p>
                              <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-graphite">
                                <span className="inline-flex items-center gap-1"><CabinSeat size={13} /> Up to {spec.maxSeats}</span>
                                <span className="inline-flex items-center gap-1"><Luggage size={13} /> {spec.bags} bags</span>
                                <span className="inline-flex items-center gap-1"><Gauge size={13} /> {spec.rangeNm.toLocaleString()} nm</span>
                              </p>
                              {tooSmall && <p className="mt-1 text-[12px] font-medium text-bad">Seats up to {spec.maxSeats}</p>}
                              {!tooSmall && stop && <p className="mt-1 text-[12px] font-medium text-warn">Likely needs a fuel stop on this route</p>}
                            </div>
                            <div className="col-span-2 flex items-center justify-between border-t border-line pt-2 sm:col-span-1 sm:block sm:border-0 sm:pt-0 sm:text-right">
                              <p className="code text-[16px] font-semibold">{e.total ? usd(e.total) : "Quote"}</p>
                              <p className="muted text-[12px]">{e.total ? `est. · ${hoursLabel(e.hours)}` : rateLabel(c.slug)}</p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                    <li>
                      <button type="button" onClick={() => up({ category: "any", types: [] })}
                        className={`card flex w-full items-center gap-4 p-4 text-left ${d.category === "any" ? "border-ink! ring-1 ring-ink" : "card-hover"}`}>
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-mist"><Sparkles size={16} /></span>
                        <span className="flex-1"><span className="block font-semibold">Let the desk recommend</span><span className="muted block text-[13px]">We quote the best value aircraft for your passengers and route.</span></span>
                        {d.category === "any" && <Check size={16} />}
                      </button>
                    </li>
                  </ul>

                  {cls && (
                    <div className="card mt-4 p-4">
                      <p className="font-medium">Preferred aircraft types <span className="muted font-normal">(optional)</span></p>
                      <p className="muted text-[13px]">Your request goes to every operator flying the types you pick. Leave blank to hear from all {CATEGORIES.find((c) => c.slug === cls)?.name.toLowerCase()} operators.</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {CATEGORIES.find((c) => c.slug === cls)!.types.map((t) => {
                          const sel = d.types.includes(t);
                          return <button key={t} type="button" onClick={() => up({ types: sel ? d.types.filter((x) => x !== t) : [...d.types, t] })} className={`chip ${sel ? "chip-on" : ""}`}>{sel && <Check size={13} />}{t}</button>;
                        })}
                      </div>
                    </div>
                  )}
                  <p className="muted mt-4 text-[13px]">Prefer a specific type? Compare them in the <Link href="/aircraft" className="font-medium text-ink underline underline-offset-4">aircraft guide</Link> and name it in your notes.</p>
                </>
              )}
            </section>
          )}

          {step === 2 && svc === "cargo" && (
            <section className="space-y-4">
              <div>
                <h1 className="h2">Shipment details</h1>
                <p className="muted mt-1 text-[15px]">Operators use these to pick an aircraft that fits by weight, volume and door size.</p>
              </div>
              <div className="card grid gap-4 p-4 sm:grid-cols-2">
                <NumField label="Total weight (lb)" value={d.cargo.weightLb} onChange={(n) => up({ cargo: { ...d.cargo, weightLb: n } })} max={600000} />
                <NumField label="Pieces" value={d.cargo.pieces} onChange={(n) => up({ cargo: { ...d.cargo, pieces: Math.max(1, n) } })} max={10000} />
                <div className="sm:col-span-2">
                  <p className="label">Largest piece (inches)</p>
                  <div className="mt-1.5 grid grid-cols-3 gap-2">
                    <NumField label="Length" value={d.cargo.length} onChange={(n) => up({ cargo: { ...d.cargo, length: n } })} max={2000} small />
                    <NumField label="Width" value={d.cargo.width} onChange={(n) => up({ cargo: { ...d.cargo, width: n } })} max={1000} small />
                    <NumField label="Height" value={d.cargo.height} onChange={(n) => up({ cargo: { ...d.cargo, height: n } })} max={1000} small />
                  </div>
                </div>
                <label className="sm:col-span-2"><span className="label">What is the cargo?</span>
                  <input className="field mt-1.5" maxLength={300} placeholder="Aircraft parts, machinery, pharma, livestock" value={d.cargo.commodity} onChange={(e) => up({ cargo: { ...d.cargo, commodity: e.target.value } })} />
                </label>
                <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="h-4 w-4 accent-black" checked={d.cargo.dg} onChange={(e) => up({ cargo: { ...d.cargo, dg: e.target.checked } })} /><TriangleAlert size={16} /><span className="text-[14px]">Dangerous goods</span></label>
                <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="h-4 w-4 accent-black" checked={d.cargo.temp} onChange={(e) => up({ cargo: { ...d.cargo, temp: e.target.checked } })} /><Thermometer size={16} /><span className="text-[14px]">Temperature controlled</span></label>
              </div>
              <AddOns />
              <label className="card block p-4"><span className="font-medium">Notes for the cargo desk</span> <span className="muted text-[13px]">(optional)</span>
                <textarea className="field mt-2" rows={3} maxLength={2000} placeholder="Packaging, loading equipment, delivery windows" value={d.notes} onChange={(e) => up({ notes: e.target.value })} />
              </label>
            </section>
          )}

          {step === 2 && svc !== "cargo" && (
            <section className="space-y-4">
              <div>
                <h1 className="h2">{svc === "airliner" ? "Group details" : "Passenger details"}</h1>
                <p className="muted mt-1 text-[15px]">Operators use these to confirm weight, cabin and baggage space.</p>
              </div>
              <div className="card divide-y divide-line">
                {svc === "jet" && (
                  <div className="flex items-center justify-between gap-4 p-4">
                    <div><p className="font-medium">Lead passenger</p><p className="muted text-[13px]">{account.signedIn ? `You, from your account${account.email ? ` (${account.email})` : ""}.` : "You. Sign in when you submit, and your request stays saved on this device."}</p></div>
                  </div>
                )}
                <div className="flex items-center justify-between gap-4 p-4">
                  <div><p className="font-medium">{d.pax} {d.pax === 1 ? "passenger" : "passengers"}</p><p className="muted text-[13px]">{svc === "jet" ? "Names and dates of birth, as on each ID, are taken at checkout, as on an airline booking." : "Names go on the manifest before departure."}</p></div>
                  <button type="button" onClick={() => setStep(0)} className="text-[13px] font-medium underline underline-offset-4">Change</button>
                </div>
                <div className="p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-medium">Bags</p>
                    {bagTotal === 0 && (
                      <button type="button" aria-pressed={bagsChosen} onClick={() => { up({ bags: {} }); setBagsChosen(true); setError(""); }}
                        className={`chip ${bagsChosen ? "chip-on" : ""}`}>No bags</button>
                    )}
                  </div>
                  <p className="muted mt-1 text-[13px]">Count every piece for the whole group. The operator plans weight and hold space from this.</p>
                  <ul className="mt-2 divide-y divide-line">
                    {BAGS.map(({ key, label, hint, Icon }) => (
                      <li key={key} className="flex items-center justify-between gap-3 py-3">
                        <span className="flex min-w-0 items-center gap-3">
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist text-ink"><Icon size={20} /></span>
                          <span className="min-w-0"><span className="block text-[15px] text-ink">{label}</span><span className="block text-[12px] text-graphite">{hint}</span></span>
                        </span>
                        <Stepper value={d.bags[key] ?? 0} min={0} max={svc === "airliner" ? 900 : 40} label={label} onChange={(n) => { up({ bags: { ...d.bags, [key]: n } }); setBagsChosen(true); setError(""); }} />
                      </li>
                    ))}
                  </ul>
                  {cls && bagTotal > CLASS_SPECS[cls].bags && (
                    <p className="mt-3 flex gap-2 rounded-xl bg-mist p-3 text-[13px] text-charcoal"><Info size={16} className="mt-0.5 shrink-0" />
                      {`${CATEGORIES.find((c) => c.slug === cls)?.name ?? "This"} jets hold about ${CLASS_SPECS[cls].bags} bags. Our desk will confirm the space or suggest a larger cabin.`}</p>
                  )}
                </div>
                {svc === "jet" && (
                  <label className="flex cursor-pointer items-center gap-3 p-4">
                    <input type="checkbox" className="h-4 w-4 accent-black" checked={d.pets} onChange={(e) => up({ pets: e.target.checked })} />
                    <PawPrint size={16} /> <span className="text-[14px]">Traveling with a pet</span>
                  </label>
                )}
              </div>

              <AddOns />
              {svc === "jet" && CONCIERGE_SHOWN && <Bundle />}

              <label className="card block p-4"><span className="font-medium">Notes for the trip desk</span> <span className="muted text-[13px]">(optional)</span>
                <textarea className="field mt-2" rows={3} maxLength={2000} placeholder={svc === "airliner" ? "Group name, special seating, equipment, ground handling" : "Dietary needs, FBO preference, special requests"} value={d.notes} onChange={(e) => up({ notes: e.target.value })} />
              </label>
              {svc === "jet" && sendNotes}
            </section>
          )}

          {step === 3 && (
            <section>
              <h1 className="h2">Review your request</h1>
              <p className="muted mt-1 text-[15px]">One request goes to every matching certificated operator.</p>
              <div className="card mt-5 divide-y divide-line text-[14px]">
                {d.legs.map((l, i) => (
                  <div key={i} className="flex items-center justify-between gap-4 p-4">
                    <span className="muted">Flight {i + 1}</span>
                    <span className="text-right"><RoutePair from={l.from} to={l.to} /><span className="muted block text-[12px]">{l.date}{l.time ? ` at ${l.time}` : ""}</span></span>
                  </div>
                ))}
                <ReviewRow k={svc === "cargo" ? "Freighter" : "Aircraft"} v={className} onEdit={() => setStep(1)} />
                {d.types.length > 0 && <ReviewRow k="Preferred types" v={d.types.join(", ")} onEdit={() => setStep(1)} />}
                {svc === "cargo" ? (
                  <>
                    <ReviewRow k="Shipment" v={cargoLine} onEdit={() => setStep(2)} />
                    <ReviewRow k="Cargo" v={`${d.cargo.commodity || "Not set"}${d.cargo.dg ? ", dangerous goods" : ""}${d.cargo.temp ? ", temperature controlled" : ""}`} onEdit={() => setStep(2)} />
                    {d.cargo.length > 0 && <ReviewRow k="Largest piece" v={`${d.cargo.length} x ${d.cargo.width} x ${d.cargo.height} in`} onEdit={() => setStep(2)} />}
                  </>
                ) : (
                  <>
                    <ReviewRow k="Passengers" v={String(d.pax)} onEdit={() => setStep(2)} />
                    <ReviewRow k="Bags" v={`${Object.entries(d.bags).filter(([, n]) => n).map(([k, n]) => `${n} ${bagLabel(k)}`).join(", ") || "No bags"}${d.pets ? ", pet" : ""}`} onEdit={() => setStep(2)} />
                  </>
                )}
                {d.addons.length > 0 && <ReviewRow k="Add ons" v={d.addons.map((a) => addonList.find((x) => x.id === a)?.label ?? a).join(", ")} onEdit={() => setStep(2)} />}
                {bundle.length > 0 && <ReviewRow k="Trip bundle" v={bundle.map((b) => BUNDLE_PARTS.find((x) => x.id === b)?.label ?? b).join(", ")} onEdit={() => setStep(2)} />}
              </div>
              {sendNotes}
            </section>
          )}

          {error && <p role="alert" className="mt-4 rounded-md border border-bad/20 bg-[#fdf2f1] px-3 py-2 text-[13px] font-medium text-bad">{error}</p>}

          <div className="e-bknav">
            {step > 0 ? <button type="button" className="e-btn e-ol" onClick={() => { setError(""); setStep(step - 1); }}><ChevronLeft size={16} /> Back</button> : <span />}
            <button type="button" className="e-btn" disabled={pending || (step === last && held)} onClick={step < last ? next : send}>{cta}</button>
          </div>
        </div>

        <aside className="e-bkside"><div className="e-bkstick">{summary}
          <button type="button" className="e-btn e-bkgo" disabled={pending || (step === last && held)} onClick={step < last ? next : send}>{cta}</button>
          <p className="e-fine">{svc === "jet" ? `Point to point total, positioning included. ${FET_US}. ` : ""}No charge until you accept a quote.</p>
        </div></aside>
      </div>

      {/* Mobile action bar */}
      <div className="pb-safe e-bkbar lg:hidden">
        <div className="e-wrap flex items-center justify-between gap-3 py-3">
          <div className="min-w-0">
            <p className="text-[15px] font-semibold">{est.total ? usd(est.total) : "Free to request"}</p>
            <p className="muted text-[12px]">{est.total ? "Estimate. Operators quote the final price" : "Operators reply with jets and prices"}</p>
          </div>
          <button type="button" className="e-btn" disabled={pending || (step === last && held)} onClick={step < last ? next : send}>{cta}</button>
        </div>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return <div className="flex justify-between gap-4"><dt className="muted">{k}</dt><dd className="text-right font-medium">{v}</dd></div>;
}

function ReviewRow({ k, v, onEdit }: { k: string; v: string; onEdit: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <span className="muted">{k}</span>
      <span className="flex items-center gap-3 text-right"><span className="font-medium">{v}</span><button type="button" onClick={onEdit} className="text-[12px] font-medium underline underline-offset-4">Edit</button></span>
    </div>
  );
}

function Stepper({ value, min, max, label, onChange }: { value: number; min: number; max: number; label: string; onChange: (n: number) => void }) {
  return (
    <span className="flex items-center gap-1">
      <button type="button" aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className="grid h-11 w-11 place-items-center rounded-full border border-line hover:bg-mist disabled:opacity-40 lg:h-9 lg:w-9"><Minus size={14} /></button>
      <span className="code w-8 text-center text-[14px] font-medium">{value}</span>
      <button type="button" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className="grid h-11 w-11 place-items-center rounded-full border border-line hover:bg-mist disabled:opacity-40 lg:h-9 lg:w-9"><Plus size={14} /></button>
    </span>
  );
}

function NumField({ label, value, onChange, max, small = false }: { label: string; value: number; onChange: (n: number) => void; max: number; small?: boolean }) {
  return (
    <label className="block">
      <span className={small ? "text-[12px] text-graphite" : "label"}>{label}</span>
      <input type="number" inputMode="numeric" min={0} max={max} className="field code mt-1.5" value={value || ""} placeholder="0"
        onChange={(e) => onChange(Math.min(max, Math.max(0, Math.round(Number(e.target.value) || 0))))} />
    </label>
  );
}
