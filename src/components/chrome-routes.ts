// Which screens get which chrome. Kept in one place so the tab bar, header,
// footer and action bars always agree.

/** Staff screens use their own desktop workspace, never the traveler chrome. */
export const isStaffRoute = (p: string) => p.startsWith("/ops") || p.startsWith("/partner") || p.startsWith("/admin");

/** Full screen task flows on phones: no site header, no tab bar. */
export const isFocusRoute = (p: string) => p.startsWith("/book") || /^\/trips\/[^/]+\/(checkout|quotes\/)/.test(p);

export const hideTabBar = (p: string) => isStaffRoute(p) || isFocusRoute(p);
