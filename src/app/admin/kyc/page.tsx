import { q } from "@/lib/db";
import { dateShort, dateTime } from "@/lib/format";
import { Notice } from "@/components/Section";
import { AdminTitle } from "../_ui/Table";
import { reviewKyc } from "../actions";
import { requireAdmin } from "@/lib/session";

type U = { id: string; email: string; first_name: string | null; middle_name: string | null; last_name: string | null; date_of_birth: string | null; phone: string | null;
  email_verified_at: string | null; phone_verified_at: string | null; created_at: string };
type Doc = { user_id: string; doc_type: string; file_name: string; file_size: number; sha256: string; storage: string; created_at: string };

export default async function AdminKyc({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  const users = await q<U>("select * from users where kyc_status = 'submitted' order by created_at");
  const docs = users.length ? await q<Doc>("select * from kyc_documents where user_id = any($1::uuid[]) order by created_at", [users.map((u) => u.id)]) : [];
  return (
    <>
      <AdminTitle title="Identity review" intro="Check the legal name, date of birth and driver's license against the client's profile before approving." />
      {error && <Notice tone="bad">{error}</Notice>}
      <Notice>Test mode stores document details only (name, size and fingerprint), not the image. Connect secure document storage or a licensed identity provider before going live.</Notice>
      {!users.length && <p className="muted card p-8 text-center text-[15px]">No identity checks waiting.</p>}
      <div className="space-y-4">
        {users.map((u) => (
          <div key={u.id} className="card p-5">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <p className="h3">{[u.first_name, u.middle_name, u.last_name].filter(Boolean).join(" ")}</p>
                <p className="muted text-[14px]">{u.email} · {u.phone ?? "no phone"}</p>
              </div>
              <p className="muted text-[13px]">Joined {dateShort(u.created_at)}</p>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-[14px] sm:grid-cols-4">
              <div><dt className="muted">Date of birth</dt><dd>{dateShort(u.date_of_birth)}</dd></div>
              <div><dt className="muted">Email verified</dt><dd>{u.email_verified_at ? "Yes" : "No"}</dd></div>
              <div><dt className="muted">Phone verified</dt><dd>{u.phone_verified_at ? "Yes" : "No"}</dd></div>
            </dl>
            <ul className="mt-3 space-y-1 text-[13px]">
              {docs.filter((d) => d.user_id === u.id).map((d) => (
                <li key={d.sha256 + d.created_at} className="rounded-lg bg-mist px-3 py-2">{d.doc_type.replace(/_/g, " ")}: {d.file_name}, {Math.round(d.file_size / 1024)} KB, uploaded {dateTime(d.created_at)} <span className="muted">({d.storage.replace("_", " ")})</span></li>
              ))}
            </ul>
            <form action={reviewKyc} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input type="hidden" name="id" value={u.id} />
              <input name="note" className="field h-10 flex-1" placeholder="Note to the client (required to reject)" maxLength={500} />
              <button name="decision" value="approved" className="btn-primary btn-sm h-10">Approve</button>
              <button name="decision" value="rejected" className="btn-secondary btn-sm h-10">Reject</button>
            </form>
          </div>
        ))}
      </div>
    </>
  );
}
