import Link from "next/link";
import type { ReactNode } from "react";

// Article text: plain words plus [label](url) links and **bold**. Internal links ("/...") use Next links;
// external links must be https and open in a new tab. Anything else stays as plain text.
const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*(.+?)\*\*/g;

export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0, k = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    if (m[3] !== undefined) out.push(<strong key={k++}>{m[3]}</strong>);
    else {
      const [label, href] = [m[1], m[2]];
      if (/^\/(?!\/)/.test(href)) out.push(<Link key={k++} href={href}>{label}</Link>);
      else if (/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(href)) out.push(<a key={k++} href={href} target="_blank" rel="noopener">{label}</a>);
      else out.push(label);
    }
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Same text as Markdown with absolute internal links, for llms-full.txt. */
export function richToMd(text: string, site: string) {
  return text.replace(/\[([^\]]+)\]\((\/(?!\/)[^)\s]*)\)/g, (_, l, h) => `[${l}](${site}${h})`);
}

/** Plain words only. */
export function richToPlain(text: string) {
  return text.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1");
}
