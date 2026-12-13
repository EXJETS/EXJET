import Link from "next/link";
import { Logo } from "./Logo";
import { currentUser, displayName } from "@/lib/session";
import { UserMenu } from "./UserMenu";
import { MobileMenu } from "./MobileMenu";
import { actorFor, isStaff, marketplaceEnabled } from "@/lib/mkt/core";

const NAV = [
  { href: "/private-jet-charter", label: "Private jets" },
  { href: "/airliner-charter", label: "Group charter" },
  { href: "/air-cargo-charter", label: "Air cargo" },
  { href: "/membership", label: "Membership" },
  { href: "/search", label: "Fleet" },
  { href: "/routes", label: "Routes" },
  { href: "/jets-for-sale", label: "Jets for sale" },
];

export async function Header() {
  const user = await currentUser();
  // Marketplace links live in the account menu so the approved main navigation stays as it is.
  let extra: [string, string][] = [];
  if (user && marketplaceEnabled()) {
    const a = await actorFor(user);
    extra = [["/chauffeur", "Chauffeur"], ["/stays", "Hotels and experiences"], ["/empty-legs", "Empty legs"], ["/rewards", "Membership and rewards"],
      ...(a.orgs.length ? [["/partner", "Partner portal"] as [string, string]] : []), ...(isStaff(a) ? [["/ops", "EXJET operations"] as [string, string]] : [])];
  }
  return (
    <header className="sticky top-0 z-40 border-b border-platinum bg-white/85 backdrop-blur-md">
      <div className="wrap flex h-14 items-center gap-6 lg:h-16">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-md px-3 py-1.5 text-[14px] text-graphite transition-colors hover:bg-mist hover:text-ink">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <Link href="/trips" className="btn-ghost btn-sm hidden lg:inline-flex">Trips</Link>
              <Link href="/inbox" className="btn-ghost btn-sm hidden lg:inline-flex">Inbox</Link>
              <UserMenu name={displayName(user)} admin={user.role === "admin"} extra={extra} />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm lg:hidden">Log in</Link>
              <Link href="/login" className="btn-secondary btn-sm hidden lg:inline-flex">Log in</Link>
              <Link href="/signup" className="btn-primary btn-sm hidden lg:inline-flex">Sign up</Link>
            </>
          )}
          <MobileMenu items={NAV} />
        </div>
      </div>
    </header>
  );
}
