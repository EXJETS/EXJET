import { q } from "@/lib/db";
import type { Leg } from "@/lib/format";
import type { User } from "@/lib/session";

export type TripRow = { ref: string; legs: Leg[]; passengers: number; category: string | null; status: string; created_at: string; bags: string | null };

/** The signed in traveler's own requests, newest first. Nothing is shown for other accounts. */
export async function myTripRows(user: User | null): Promise<TripRow[]> {
  if (!user) return [];
  return q<TripRow>(`select r.ref, r.legs, r.passengers, r.category, r.status, r.created_at, null::text as bags from rfqs r where r.user_id = $1 order by r.created_at desc`, [user.id]);
}

export const cleanCode = (s: string | undefined) => (s ?? "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
