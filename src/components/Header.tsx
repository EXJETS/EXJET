import Link from "next/link";
import { Logo } from "./Logo";
import { currentUser, displayName } from "@/lib/session";
import { UserMenu } from "./UserMenu";
import { MobileMenu } from "./MobileMenu";
import { SITE_SERVICES } from "@/lib/site-services";
import { actorFor, isStaff, marketplaceEnabled } from "@/lib/mkt/core";

// Main navigation: the six services, in EXJET's order. White bar, hairline,
// centered navigation, one primary action.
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
    <header className="sticky top-0 z-40 border-b border-platinum bg-white/90 backdrop-blur-md">
      <div className="wrap flex h-14 items-center gap-8 lg:h-[72px]">
        <Logo />
        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="relative py-2 text-[14px] text-charcoal transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-ink after:transition-transform after:duration-200 hover:text-ink hover:after:scale-x-100">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {user ? (
            <>
              <Link href="/trips" className="btn-ghost btn-sm hidden lg:inline-flex">Trips</Link>
              <Link href="/inbox" className="btn-ghost btn-sm hidden lg:inline-flex">Inbox</Link>
              <UserMenu name={displayName(user)} admin={user.role === "admin"} extra={extra} />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">Log in</Link>
              <Link href="/book" className="btn-primary hidden lg:inline-flex">Request a flight</Link>
            </>
          )}
          <MobileMenu items={NAV} />
        </div>
      </div>
    </header>
  );
}
