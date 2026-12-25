"use client";
import { usePathname } from "next/navigation";
import { isFocusRoute, isStaffRoute } from "./chrome-routes";

// App screens behave like an app on phones. Task flows (booking, quote
// details, checkout) are full screen below lg and drop the footer everywhere. Trips, inbox and account keep
// the header but drop the long site footer, so the tab bar is the bottom of
// the page. Staff screens (operations, partner) have their own workspace and
// never show the traveler header or footer.
// Only the payment hand off drops the footer on phones; every website page keeps it (no app tab bar).
const APP = ["/expay/"];

export function ChromeShell({ children, part = "header" }: { children: React.ReactNode; part?: "header" | "footer" }) {
  const path = usePathname();
  if (isStaffRoute(path) && !path.startsWith("/admin")) return null;
  // Operator quote links are a partner screen: their own plain header, no traveler chrome.
  if (path.startsWith("/quote/")) return null;
  const focus = isFocusRoute(path);
  if (focus && part === "footer") return null;
  const app = part === "footer" && APP.some((p) => path.startsWith(p));
  return <div className={focus || app ? "hidden lg:contents" : "contents"}>{children}</div>;
}
