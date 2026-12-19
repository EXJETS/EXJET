import { q } from "@/lib/db";
import { staffActor } from "@/lib/mkt/web";
import { opsHospitality } from "@/lib/mkt/hospitality";
import { formatMoney } from "@/lib/mkt/money";
import { H, T, ts } from "../_ui/bits";

export default async function OpsPartners() {
  const actor = await staffActor("/ops/partners");
  const hosp = await opsHospitality(actor);
  const rides = await q<{ ref: string; mode: string; partner: string; vehicle: string; pickup_local: string; status: string; currency: string; supplier_cost_minor: string; traveler_price_minor: string; included_with_charter: boolean; trip: string }>(
    `select r.ref, r.mode, coalesce(o.trade_name, o.legal_name) partner, v.name vehicle, r.pickup_local, r.status, r.currency, r.supplier_cost_minor, r.traveler_price_minor, r.included_with_charter, t.ref trip
       from chauffeur_rides r join organizations o on o.id = r.org_id join vehicle_classes v on v.id = r.vehicle_class_id join mkt_trips t on t.id = r.trip_id order by r.created_at desc limit 200`);
  return (
    <div>
      <p className="mb-4 text-[13px] text-graphite">All staging partners here are fictional. None of them implies a real partnership or ticket allocation.</p>
      <H>Chauffeur rides</H>
      <T head={["Ride", "Trip", "Type", "Partner", "Vehicle", "Pickup (local)", "Traveler price", "Supplier cost", "Status"]} rows={rides.map((r) => [r.ref, r.trip, r.mode.replace(/_/g, " "), r.partner, r.vehicle, r.pickup_local.replace("T", " "),
        r.included_with_charter ? "Included" : formatMoney(r.traveler_price_minor, r.currency), formatMoney(r.supplier_cost_minor, r.currency), r.status])} empty="No rides yet." />
      <H>Hotels and experiences</H>
      <T head={["Request", "Listing", "Partner", "Traveler", "Start", "Guests", "Status"]} rows={hosp.map((h) => [h.ref, h.name, h.partner, h.email, ts(h.start_date, 10), h.guests, h.status.replace(/_/g, " ")])} empty="No hospitality requests yet." />
    </div>
  );
}
