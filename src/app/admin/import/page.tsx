import { one } from "@/lib/db";
import { AIRCRAFT_COLUMNS, OPERATOR_COLUMNS } from "@/lib/importer";
import { CATEGORIES, AMENITIES, SAFETY_TIERS } from "@/lib/catalog";
import { AdminTitle } from "../_ui/Table";
import { ImportForm, ClearSamplesForm } from "./ImportForms";
import { requireAdmin } from "@/lib/session";

export default async function AdminImport() {
  await requireAdmin();
  const counts = await one<{ aircraft: number; listings: number; operators: number }>(`select
    (select count(*)::int from aircraft where sample) as aircraft,
    (select count(*)::int from sale_listings where sample) as listings,
    (select count(*)::int from operators where sample) as operators`);
  return (
    <>
      <AdminTitle title="Data import" intro="Load your aircraft and operator database. Check first, then import. Imported rows replace nothing; matching operators are updated." />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <ImportForm templates={{ aircraft: AIRCRAFT_COLUMNS.join(","), operators: OPERATOR_COLUMNS.join(",") }} />
        <div className="space-y-4">
          <div className="card space-y-3 p-5 text-[14px]">
            <p className="h3">Field guide</p>
            <p><span className="font-semibold">category:</span> {CATEGORIES.map((c) => c.slug).join(", ")}</p>
            <p><span className="font-semibold">amenities:</span> separate with |, for example Wi-Fi|Full galley. Known values: {AMENITIES.join(", ")}.</p>
            <p><span className="font-semibold">photos:</span> https links separated with |.</p>
            <p><span className="font-semibold">operator_name:</span> matched to an existing operator, or created.</p>
            <p><span className="font-semibold">safety_tier:</span> {SAFETY_TIERS.join(", ")}.</p>
            <p><span className="font-semibold">featured, floating_fleet:</span> yes or no.</p>
            <p className="muted">JSON works too: an array of objects with the same field names.</p>
          </div>
          <ClearSamplesForm counts={counts ?? { aircraft: 0, listings: 0, operators: 0 }} />
        </div>
      </div>
    </>
  );
}
