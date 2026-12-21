import Link from "next/link";
import { currentUser, displayName } from "@/lib/session";
import { UserMenu } from "./UserMenu";
import { actorFor, isStaff, marketplaceEnabled } from "@/lib/mkt/core";
import { ChevronLogo, XI } from "./x/icons";
import { HeaderNav } from "./x/HeaderNav";
import { XMenu } from "./x/XMenu";

// Top bar from the EXJET website wireframe (Dec 20 2026): navy, the chevron alone, the four
// services (Jet charter, Confirmed one ways, Membership, Aircraft sales), Sign in and
// Request a quote. Phones: the chevron and one Menu button.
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
              <span className="x-dsk"><UserMenu name={displayName(user)} admin={user.role === "admin"} extra={extra} /></span>
            </>
          ) : (
            <Link href="/login" className="x-acct x-dsk" aria-label="Sign in"><XI n="user" /><span className="x-lbl">Sign in</span></Link>
          )}
          <Link href="/#quote" className="x-acct x-qt x-dsk"><span className="x-lbl">Request a quote</span></Link>
          <Link href="/membership#apply" className="x-rq x-dsk">Become a member</Link>
          <XMenu signedIn={!!user} />
        </div>
      </div>
    </header>
  );
}
