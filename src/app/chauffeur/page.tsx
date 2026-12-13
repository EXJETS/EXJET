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
import { AppPage, PageTitle, ActionBar, Disclosure } from "@/components/mkt/ui";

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
  const first = options[0];
  return (
    <AppPage>
      <PageTitle title="Chauffeur" sub="Airport transfers, point to point, by the hour or round trip." />
      <div className="mt-3"><StagingNote /></div>
      <div className="mt-3"><Flash sp={sp} /></div>
      <form className="mt-5 grid grid-cols-2 gap-3 rounded-2xl bg-mist p-4 sm:grid-cols-4 sm:items-end" role="search">
        <label className="col-span-2"><span className="label">Airport</span><input name="airport" defaultValue={sp.airport ?? ""} className="field" placeholder="SNA or KSNA" required autoCapitalize="characters" /></label>
        <label><span className="label">Passengers</span><input name="pax" type="number" inputMode="numeric" min={1} max={14} defaultValue={pax} className="field" /></label>
        <label><span className="label">Bags</span><input name="bags" type="number" inputMode="numeric" min={0} max={20} defaultValue={bags} className="field" /></label>
        <button className="btn-primary col-span-2 h-12! rounded-xl! sm:col-span-4">Show vehicles</button>
      </form>
      {sp.airport && !airport && <p className="mt-4 text-[14px] text-bad">We could not find that airport. Try its ICAO or IATA code, like KSNA or SNA.</p>}
      {airport && (
        options.length === 0 ? <p className="mt-6 text-[14px] text-graphite">No verified chauffeur partner covers {airport.name} for {pax} passengers and {bags} bags yet.</p> : (
          <form id="ride-form" action={bookRideAction}>
            <input type="hidden" name="airport" value={airport.icao ?? airport.iata ?? ""} /><input type="hidden" name="passengers" value={pax} /><input type="hidden" name="luggage" value={bags} />
            <fieldset>
              <legend className="mt-9 text-[20px] font-semibold tracking-tight">{options.length} vehicle{options.length > 1 ? "s" : ""} at {airport.city}</legend>
              <p className="mt-1 text-[14px] text-graphite">{airport.name}. Prices before the 4% EXJET fee and taxes.</p>
              <ul className="mt-4 space-y-3">{options.map((v, i) => (
                <li key={v.id}>
                  <label className="flex cursor-pointer items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-platinum transition has-[:checked]:ring-2 has-[:checked]:ring-ink">
                    <input type="radio" name="vehicleClassId" value={v.id} defaultChecked={i === 0} className="sr-only" />
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[radial-gradient(120%_90%_at_30%_20%,#ffffff_0%,#e5e8ed_60%,#c6cbd3_100%)]"><Car size={24} strokeWidth={1.5} aria-hidden /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{v.name}</span>
                      <span className="mt-0.5 flex items-center gap-3 text-[13px] text-graphite"><span className="inline-flex items-center gap-1"><Users size={13} aria-hidden />{v.passengers}</span><span className="inline-flex items-center gap-1"><Luggage size={13} aria-hidden />{v.luggage}</span><span className="truncate">{v.org_name}</span></span>
                    </span>
                    <span className="shrink-0 text-right"><span className="block text-[17px] font-semibold">{formatMoney(v.transfer_minor, v.currency)}</span><span className="block text-[12px] text-graphite">{formatMoney(v.hourly_minor, v.currency)}/h</span></span>
                  </label>
                </li>))}</ul>
            </fieldset>
            <h2 className="mt-9 text-[20px] font-semibold tracking-tight">Ride details</h2>
            <div className="mt-3 grid gap-3 rounded-2xl bg-white p-4 ring-1 ring-platinum sm:grid-cols-2">
              <label><span className="label">Ride type</span><select name="mode" className="field"><option value="airport_transfer">Airport transfer</option><option value="round_trip">Round trip</option><option value="hourly">By the hour</option><option value="city_to_city">Point to point</option></select></label>
              <label><span className="label">Direction</span><select name="direction" className="field"><option value="from_airport">From the airport</option><option value="to_airport">To the airport</option></select></label>
              <label className="sm:col-span-2"><span className="label">Address</span><input name="address" className="field" placeholder="Hotel, home or office" /></label>
              <label className="sm:col-span-2"><span className="label">Pickup, local time</span><input type="datetime-local" name="pickupLocal" className="field" defaultValue={soon} required /></label>
            </div>
            <div className="mt-3">
              <Disclosure title="More options" sub="Second address, return, hours, driver notes">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="sm:col-span-2"><span className="label">Second address (point to point)</span><input name="address2" className="field" /></label>
                  <label><span className="label">Return pickup (round trip)</span><input type="datetime-local" name="returnLocal" className="field" /></label>
                  <label><span className="label">Hours (by the hour)</span><input type="number" name="hours" min={1} max={24} className="field" /></label>
                  <label className="sm:col-span-2"><span className="label">Notes for the driver</span><input name="notes" className="field" maxLength={300} /></label>
                </div>
              </Disclosure>
            </div>
            <p className="mt-4 text-[13px] text-graphite">The exact pickup point is shared once the partner confirms. Card payment through the EXPAY sandbox, nothing is charged.</p>
          </form>
        )
      )}
      {airport && first && (
        <ActionBar label={`From ${formatMoney(first.transfer_minor, first.currency)}`} note="Full total before you sign">
          {actor ? <button form="ride-form" className="btn-primary h-12! rounded-xl! px-6! text-[16px]!">Review price</button> : <Link className="btn-primary h-12! rounded-xl! px-6!" href={`/login?next=${encodeURIComponent(`/chauffeur?airport=${sp.airport}&pax=${pax}&bags=${bags}`)}`}>Sign in to book</Link>}
        </ActionBar>
      )}
    </AppPage>
  );
}
