import Link from "next/link";
import { StatePanel } from "@/components/StatePanel";

export default function NotFound() {
  return (
    <StatePanel code="404 · Page not found" title="This page is not on the flight plan." body="The link may be old, or the aircraft is no longer listed.">
      <Link href="/book" className="btn-primary">Book a jet</Link>
      <Link href="/" className="btn-secondary">Go home</Link>
    </StatePanel>
  );
}
