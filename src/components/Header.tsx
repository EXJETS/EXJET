import Link from "next/link";
import { Logo } from "./Logo";
import { currentUser, displayName } from "@/lib/session";
import { UserMenu } from "./UserMenu";

const NAV = [
  { href: "/search", label: "Charter" },
  { href: "/find-a-flight", label: "Find a flight" },
  { href: "/jets-for-sale", label: "Jets for sale" },
  { href: "/services", label: "Services" },
  { href: "/insights", label: "Insights" },
];

export async function Header() {
  const user = await currentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-platinum bg-white/90 backdrop-blur-xl">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3.5 py-2 text-[15px] font-medium text-charcoal hover:bg-mist">
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <Link href="/trips" className="btn-ghost btn-sm hidden sm:inline-flex">Trips</Link>
              <UserMenu name={displayName(user)} admin={user.role === "admin"} />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost btn-sm">Sign in</Link>
              <Link href="/signup" className="btn-primary btn-sm hidden sm:inline-flex">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
