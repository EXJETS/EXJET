import Link from "next/link";
import { Logo } from "./Logo";
import { currentUser, displayName } from "@/lib/session";
import { UserMenu } from "./UserMenu";
import { MobileMenu } from "./MobileMenu";
import { SITE_SERVICES } from "@/lib/site-services";
import { actorFor, isStaff, marketplaceEnabled } from "@/lib/mkt/core";

// Main navigation: the six services, in EXJET's order. Navy bar carrying the
// white wordmark, quiet white navigation, one primary action.
const NAV = SITE_SERVICES.map((s) => ({ href: s.href, label: s.label }));

export async function Header() {
  const user = await currentUser();
  // Marketplace links live in the account menu so the approved main navigation stays as it is.
  let extra: [string, string][] = [];
  if (user && marketplaceEnabled()) {
    const a = await actorFor(user);
    extra = [["/rewards", "Rewards"],
      ...(a.orgs.length ? [["/partner", "Partner portal"] as [string, string]] : []), ...(isStaff(a) ? [["/ops", "EXJET operations"] as [string, string]] : [])];
  }
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy text-white">
      <div className="wrap flex h-14 items-center gap-8 lg:h-[76px]">
        <Logo light />
        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="relative py-2 text-[13.5px] tracking-[0.01em] text-white/75 transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-silver after:transition-transform after:duration-200 hover:text-white hover:after:scale-x-100">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {user ? (
            <>
              <Link href="/trips" className="btn-sm btn hidden text-white/80 hover:bg-white/10 hover:text-white lg:inline-flex">Trips</Link>
              <Link href="/inbox" className="btn-sm btn hidden text-white/80 hover:bg-white/10 hover:text-white lg:inline-flex">Inbox</Link>
              <UserMenu name={displayName(user)} admin={user.role === "admin"} extra={extra} />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-sm text-white/80 hover:bg-white/10 hover:text-white">Log in</Link>
              <Link href="/book" className="btn-light hidden lg:inline-flex">Request a flight</Link>
            </>
          )}
          <MobileMenu items={NAV} />
        </div>
      </div>
    </header>
  );
}
