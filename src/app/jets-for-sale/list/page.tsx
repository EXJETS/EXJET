import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/lib/catalog";
import { requireUser, verificationState } from "@/lib/session";
import { PageHead, Notice } from "@/components/Section";
import { ListingForm } from "@/components/forms/ListingForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "List your aircraft", robots: { index: false } };

export default async function ListAircraftPage() {
  const user = await requireUser("/jets-for-sale/list");
  const v = verificationState(user);
  const groups = CATEGORIES.map((c) => ({ category: c.name, types: c.types }));
  return (
    <>
      <PageHead eyebrow="Aircraft sales" title="List your aircraft" intro="Listings are reviewed before they go live. We need proof of ownership, a signed mandate if you are not the owner, and maintenance records." />
      <div className="wrap max-w-3xl py-10">
        {!v.canList && v.listNextStep ? (
          <div className="space-y-4">
            <Notice tone="warn">Verify your email, phone and identity before you list an aircraft. This protects buyers and sellers.</Notice>
            <Link href={v.listNextStep} className="btn-primary">Continue verification</Link>
          </div>
        ) : (
          <ListingForm groups={groups} />
        )}
      </div>
    </>
  );
}
