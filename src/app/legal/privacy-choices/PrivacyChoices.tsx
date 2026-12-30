"use client";

import { useEffect, useState } from "react";

// Opt out of sale or sharing. EXJET does not sell or share, so this records the choice for
// this browser (first party cookie, strictly necessary) and reports Global Privacy Control.
const NAME = "exjet_optout";

export function PrivacyChoices() {
  const [gpc, setGpc] = useState(false);
  const [optOut, setOptOut] = useState(false);
  useEffect(() => {
    const g = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
    setGpc(g);
    setOptOut(g || document.cookie.split("; ").includes(`${NAME}=1`));
  }, []);
  function save(on: boolean) {
    document.cookie = `${NAME}=${on ? 1 : 0}; Path=/; Max-Age=${60 * 60 * 24 * 365 * 2}; SameSite=Lax; Secure`;
    setOptOut(on || gpc);
  }
  return (
    <div className="mt-6 rounded-lg border border-line bg-white p-5" data-privacy-choices>
      <p className="text-[15px] font-semibold">Do Not Sell or Share My Personal Information</p>
      <p className="mt-1 text-[14px] text-charcoal" data-gpc-status>
        {gpc ? "Your browser sends a Global Privacy Control signal. You are opted out on this browser." : "No Global Privacy Control signal detected on this browser."}
      </p>
      <label className="mt-4 flex items-center gap-3 text-[15px]">
        <input type="checkbox" className="h-5 w-5 accent-black" checked={optOut} disabled={gpc} onChange={(e) => save(e.target.checked)} data-optout />
        <span>Opt out of sale, sharing and targeted advertising</span>
      </label>
      <p className="mt-3 text-[13px] text-graphite" role="status" data-optout-status>{optOut ? "Opted out. EXJET does not sell or share personal information either way." : "EXJET does not sell or share personal information. Tick the box to record your choice."}</p>
    </div>
  );
}
