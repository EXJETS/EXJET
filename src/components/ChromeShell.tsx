"use client";
import { usePathname } from "next/navigation";

// App screens behave like an app on phones. The booking flow is full screen
// (no site header or footer below lg). Trips, chauffeur, stays, rewards and the
// partner and operations consoles keep the header but drop the long site footer,
// so the tab bar and the screen's action bar are the bottom of the page.
const APP = ["/trips", "/chauffeur", "/stays", "/empty-legs", "/rewards", "/partner", "/ops", "/quote/", "/expay/", "/inbox", "/account"];

export function ChromeShell({ children, part = "header" }: { children: React.ReactNode; part?: "header" | "footer" }) {
  const path = usePathname();
  const focus = path.startsWith("/book");
  const app = part === "footer" && APP.some((p) => path.startsWith(p));
  return <div className={focus || app ? "hidden lg:contents" : "contents"}>{children}</div>;
}
