"use client";
import Link from "next/link";
import { useEffect } from "react";
import { StatePanel } from "@/components/StatePanel";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <StatePanel code={error.digest ? `Error · ${error.digest}` : "Error"} title="This page did not load." body="Nothing you entered was sent twice. Try again, or write to charter@exjet.com and the desk will help.">
      <button type="button" onClick={reset} className="btn-primary">Try again</button>
      <Link href="/" className="btn-secondary">Go home</Link>
    </StatePanel>
  );
}
