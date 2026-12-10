"use client";

import { useEffect, useRef, useState } from "react";

// Hosts the Avinode web app in a same origin frame and grows it to fit.
export function AvinodeFrame() {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(640);
  const [status, setStatus] = useState<"loading" | "loaded" | "slow" | "error">("loading");

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin || e.source !== ref.current?.contentWindow) return;
      const d = e.data as { type?: string; height?: number; status?: typeof status };
      if (d?.type !== "exjet-avinode-widget") return;
      if (typeof d.height === "number" && d.height > 100 && d.height < 6000) setHeight(d.height);
      if (d.status) setStatus(d.status);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div>
      {status === "loading" && <p className="muted mb-3 text-[14px]">Loading aircraft search</p>}
      {(status === "error" || status === "slow") && (
        <p className="mb-3 rounded-xl bg-mist px-4 py-3 text-[14px] text-charcoal">
          {status === "error" ? "Aircraft search could not load." : "Aircraft search is taking longer than usual."} You can also email <a className="underline" href="mailto:charter@exjet.com">charter@exjet.com</a>.
        </p>
      )}
      <iframe ref={ref} src="/api/avinode/widget" title="EXJET aircraft search powered by Avinode" style={{ height }}
        className="w-full rounded-2xl ring-1 ring-platinum" loading="lazy" />
    </div>
  );
}
