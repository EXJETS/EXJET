import type { Metadata } from "next";
import { requireAdmin } from "@/lib/session";
import { isTestDatabase } from "@/lib/db";
import { AdminNav } from "./_ui/AdminNav";
import { Notice } from "@/components/Section";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="wrap py-6 lg:py-10">
      <div className="lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
        <aside className="mb-6 lg:mb-0">
          <p className="eyebrow mb-3 hidden lg:block">EXJET desk</p>
          <AdminNav />
        </aside>
        <div className="min-w-0 space-y-6">
          {isTestDatabase() && (
            <Notice tone="warn">Test database. Data here is placeholder or test data and can reset. Connect the production database before going live.</Notice>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
