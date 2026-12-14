import Link from "next/link";
import { Logo } from "./Logo";
import { currentUser, displayName } from "@/lib/session";
import { UserMenu } from "./UserMenu";
import { MobileMenu } from "./MobileMenu";
import { SITE_SERVICES } from "@/lib/site-services";
import { actorFor, isStaff, marketplaceEnabled } from "@/lib/mkt/core";

// Top bar as set by EXJET: wordmark, Charter, Empty legs, Aircraft sales &
// acquisitions, Sign in. Navy bar, white wordmark, quiet white navigation.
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
        <div className="flex items-center gap-5">
          <Logo light />
          {/* Brand line beside the wordmark on wide screens, as a lockup. */}
          <span className="hidden font-display text-[9.5px] uppercase tracking-[0.28em] text-[#C9CED6] xl:inline">Global Access On-Demand<sup className="ml-[0.15em] align-[0.55em] text-[0.7em] tracking-normal">™</sup></span>
        </div>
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
              <Link href="/login" className="btn btn-sm border border-white/25 text-white hover:bg-white/10">Sign in</Link>
            </>
          )}
          <MobileMenu items={NAV} />
        </div>
      </div>
    </header>
  );
}
