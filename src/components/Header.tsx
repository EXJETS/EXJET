import Link from "next/link";
import { currentUser, displayName } from "@/lib/session";
import { UserMenu } from "./UserMenu";
import { actorFor, isStaff, marketplaceEnabled } from "@/lib/mkt/core";
import { ChevronLogo, XI } from "./x/icons";
import { HeaderNav } from "./x/HeaderNav";

// Top bar from the EXJET booking design (Dec 17 2026): navy, the lockup, the six traveler
// places (Jet charter, One ways, Membership, Aircraft sales, My trips) and the account.
export async function Header() {
  const user = await currentUser();
  let extra: [string, string][] = [];
  if (user && marketplaceEnabled()) {
    const a = await actorFor(user);
    extra = [["/inbox", "Inbox"], ["/rewards", "Rewards"],
      ...(a.orgs.length ? [["/partner", "Partner portal"] as [string, string]] : []), ...(isStaff(a) ? [["/ops", "EXJET operations"] as [string, string]] : [])];
  }
  return (
    <header className="x-hd">
      <div className="x-wrap x-mainhd">
        <Link href="/" aria-label="EXJET home"><ChevronLogo /></Link>
        <HeaderNav />
        <div className="x-r">
          {user ? (
            <>
              <Link href="/account" className="x-acct lg:hidden" aria-label="Account"><XI n="user" /></Link>
              <span className="hidden lg:contents"><UserMenu name={displayName(user)} admin={user.role === "admin"} extra={extra} /></span>
            </>
          ) : (
            <Link href="/login" className="x-acct" aria-label="Sign in"><XI n="user" /><span className="x-lbl">Sign in</span></Link>
          )}
        </div>
      </div>
    </header>
  );
}
