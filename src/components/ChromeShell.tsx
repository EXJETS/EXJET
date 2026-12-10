"use client";
import { usePathname } from "next/navigation";

// The booking flow is full screen on phones, like a checkout in an app:
// the site header and footer step aside below lg. Desktop keeps them.
export function ChromeShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const focus = path.startsWith("/book");
  return <div className={focus ? "hidden lg:contents" : "contents"}>{children}</div>;
}
