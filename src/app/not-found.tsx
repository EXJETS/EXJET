import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap grid min-h-[60vh] place-items-center py-20 text-center">
      <div className="max-w-md">
        <p className="eyebrow">Page not found</p>
        <h1 className="h2 mt-3">This page is not on the flight plan.</h1>
        <p className="muted mt-3 text-[16px]">The link may be old, or the aircraft is no longer listed.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/search" className="btn-primary">Search jets</Link>
          <Link href="/" className="btn-secondary">Go home</Link>
        </div>
      </div>
    </div>
  );
}
