import type { Metadata } from "next";
import Link from "next/link";
import { Car, Luggage, Users } from "lucide-react";
import { requireMarketplace, optionalActor } from "@/lib/mkt/web";
import { airportByCode } from "@/lib/mkt/airports";
import { vehicleOptions } from "@/lib/mkt/ground";
import { formatMoney } from "@/lib/mkt/money";
import { StagingNote } from "@/components/mkt/Fictional";
import { Flash } from "@/app/ops/_ui/bits";
import { bookRideAction } from "@/app/_mkt/traveler-actions";

export const metadata: Metadata = { title: "Chauffeur", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Chauffeur({ searchParams }: { searchParams: Promise<{ airport?: string; pax?: string; bags?: string; ok?: string; err?: string }> }) {
  requireMarketplace();
  const sp = await searchParams;
  const actor = await optionalActor();
  const pax = Math.min(Math.max(Number(sp.pax) || 2, 1), 14), bags = Math.min(Math.max(Number(sp.bags) || 2, 0), 20);
  const airport = sp.airport ? await airportByCode(sp.airport) : null;
  const options = airport ? await vehicleOptions({ airportId: airport.id, passengers: pax, luggage: bags }) : [];
  const soon = new Date(Date.now() + 26 * 3600_000).toISOString().slice(0, 13) + ":00";
  return (
    <div className="wrap max-w-3xl py-8 lg:py-12">
      <h1 className="text-[30px] font-semibold tracking-[-0.04em]">Chauffeur</h1>
      <p className="muted mt-1 text-[15px]">Airport transfers, point to point, by the hour, or round trip. The exact pickup point is shared once the chauffeur partner confirms.</p>
      <div className="mt-4"><StagingNote /></div>
      <div className="mt-4"><Flash sp={sp} /></div>
      <form className="card mt-5 grid gap-3 p-4 sm:grid-cols-4 sm:items-end" role="search">
        <label className="sm:col-span-2"><span className="label">Airport or city code</span><input name="airport" defaultValue={sp.airport ?? ""} className="field" placeholder="SNA" required autoCapitalize="characters" /></label>
        <label><span className="label">Passengers</span><input name="pax" type="number" min={1} max={14} defaultValue={pax} className="field" /></label>
        <label><span className="label">Bags</span><input name="bags" type="number" min={0} max={20} defaultValue={bags} className="field" /></label>
        <button className="btn-primary sm:col-span-4">Show vehicles</button>
      </form>
      {sp.airport && !airport && <p className="mt-4 text-[14px] text-bad">We could not find that airport. Try its ICAO or IATA code, like KSNA or SNA.</p>}
      {airport && (
        options.length === 0 ? <p className="mt-6 text-[14px] muted">No verified chauffeur partner covers {airport.name} for {pax} passengers and {bags} bags yet.</p> : (
          <form action={bookRideAction} className="mt-6 space-y-4">
            <input type="hidden" name="airport" value={airport.icao ?? airport.iata ?? ""} /><input type="hidden" name="passengers" value={pax} /><input type="hidden" name="luggage" value={bags} />
            <fieldset><legend className="h3 mb-2">Vehicles at {airport.name}</legend>
              <ul className="space-y-2">{options.map((v, i) => (
                <li key={v.id}><label className="card flex cursor-pointer items-center gap-3 p-3 has-[:checked]:ring-2 has-[:checked]:ring-ink">
                  <input type="radio" name="vehicleClassId" value={v.id} defaultChecked={i === 0} />
                  <Car size={18} aria-hidden />
                  <span className="min-w-0 flex-1"><span className="block font-medium">{v.name}</span><span className="block text-[13px] text-graphite">{v.org_name} · <Users size={12} className="inline" aria-hidden /> {v.passengers} · <Luggage size={12} className="inline" aria-hidden /> {v.luggage} bags</span></span>
                  <span className="text-right text-[13px]"><span className="block font-semibold">{formatMoney(v.transfer_minor, v.currency)}</span><span className="block text-graphite">{formatMoney(v.hourly_minor, v.currency)}/h, {v.min_hours} h min</span></span>
                </label></li>))}</ul>
              <p className="mt-2 text-[12px] text-graphite">Prices are before the disclosed 4% EXJET marketplace and payment fee and any taxes. You see the full total before you sign.</p>
            </fieldset>
            <div className="card grid gap-3 p-4 sm:grid-cols-2">
              <label><span className="label">Ride type</span><select name="mode" className="field"><option value="airport_transfer">Airport transfer</option><option value="round_trip">Round trip</option><option value="hourly">By the hour</option><option value="city_to_city">Point to point</option></select></label>
              <label><span className="label">Direction</span><select name="direction" className="field"><option value="from_airport">From the airport</option><option value="to_airport">To the airport</option></select></label>
              <label className="sm:col-span-2"><span className="label">Address (hotel, home or office)</span><input name="address" className="field" placeholder="Street, city" /></label>
              <label className="sm:col-span-2"><span className="label">Second address (point to point only)</span><input name="address2" className="field" /></label>
              <label><span className="label">Pickup ({airport.tz})</span><input type="datetime-local" name="pickupLocal" className="field" defaultValue={soon} required /></label>
              <label><span className="label">Return pickup (round trip)</span><input type="datetime-local" name="returnLocal" className="field" /></label>
              <label><span className="label">Hours (by the hour)</span><input type="number" name="hours" min={1} max={24} className="field" /></label>
              <label><span className="label">Notes for the driver</span><input name="notes" className="field" maxLength={300} /></label>
            </div>
            {actor ? <button className="btn-primary w-full sm:w-auto">Review price</button> : <Link className="btn-primary" href={`/login?next=${encodeURIComponent(`/chauffeur?airport=${sp.airport}&pax=${pax}&bags=${bags}`)}`}>Sign in to book</Link>}
            <p className="text-[12px] text-graphite">Card payment through EXPAY sandbox. Nothing is charged in staging.</p>
          </form>
        )
      )}
    </div>
  );
}
