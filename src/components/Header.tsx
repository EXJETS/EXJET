import Link from "next/link";
import { currentUser, displayName } from "@/lib/session";
import { UserMenu } from "./UserMenu";
import { actorFor, isStaff, marketplaceEnabled } from "@/lib/mkt/core";
import { ChevronLogo } from "./x/icons";
import { HeaderNav } from "./x/HeaderNav";
import { XMenu } from "./x/XMenu";

// Top bar, rebuilt Dec 24 2026: navy, the chevron alone (Dec 18 2026), five services with
// Concierge as a menu, then Sign in, My trips and one white Become a member button.
// Phones: the chevron, Sign in and the menu.
export async function Header() {
  const user = await currentUser();
  let extra: [string, string][] = [];
  if (user && marketplaceEnabled()) {
    const a = await actorFor(user);
    extra = [["/inbox", "Inbox"], ["/rewards", "Rewards"],
      ...(a.orgs.length ? [["/partner", "Partner portal"] as [string, string]] : []), ...(isStaff(a) ? [["/ops", "EXJET operations"] as [string, string]] : [])];
  }
  return (
    <header className="e-hd">
      <div className="e-wrap e-row">
        <Link href="/" className="e-logo" aria-label="EXJET home"><ChevronLogo className="e-chev" /></Link>
        <HeaderNav />
        <div className="e-hr">
          {user
            ? <span className="x-dsk"><UserMenu name={displayName(user)} admin={user.role === "admin"} extra={extra} /></span>
            : <Link href="/login" className="e-tx">Sign in</Link>}
          <Link href="/trips" className="e-tx x-dsk">My trips</Link>
          <Link href="/membership#apply" className="e-btn e-lt e-mb">Become a member</Link>
          <XMenu signedIn={!!user} />
        </div>
      </div>
    </header>
  );
}
