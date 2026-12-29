"use client";
import { useState } from "react";
import { SAVINGS, breakEvenHours, jetCardCost, memberCost, usd0 } from "@/lib/member-savings";

/** Hours and wholesale rate sliders against a jet card. The static preview copy runs the
 *  same sums from x-ui.js, keyed on form.x-sav and the data-o outputs. */
export function SavingsCalc() {
  const [hours, setHours] = useState(50);
  const [rate, setRate] = useState<number>(SAVINGS.wholesaleLow);
  const card = jetCardCost(hours), mem = memberCost(hours, rate), be = breakEvenHours(rate);
  return (
    <form className="x-sav" onSubmit={(e) => e.preventDefault()} data-card={SAVINGS.jetCard} data-fee={SAVINGS.fee}>
      <div className="x-sav-in">
        <label>
          <span className="x-sav-l">Flight hours a year <b data-o="h">{hours}</b></span>
          <input type="range" name="hours" min={10} max={200} step={5} value={hours} onChange={(e) => setHours(+e.target.value)} />
        </label>
        <label>
          <span className="x-sav-l">Wholesale rate an hour <b data-o="r">{usd0(rate)}</b></span>
          <input type="range" name="rate" min={SAVINGS.wholesaleLow} max={SAVINGS.wholesaleHigh} step={100} value={rate} onChange={(e) => setRate(+e.target.value)} />
        </label>
      </div>
      <div className="x-sav-out" aria-live="polite">
        <div><span className="x-sav-k">Jet card at {usd0(SAVINGS.jetCard)} an hour</span><span className="x-num" data-o="card">{usd0(card)}</span></div>
        <div><span className="x-sav-k">Member, rate plus {usd0(SAVINGS.fee)} membership</span><span className="x-num" data-o="member">{usd0(mem)}</span></div>
        <div className="x-sav-big"><span className="x-sav-k">You save</span><span className="x-num" data-o="save">{usd0(card - mem)}</span></div>
        <p className="x-sav-be" data-o="be">{be ? `The membership pays for itself after ${Math.round(be)} flight hours.` : ""}</p>
      </div>
    </form>
  );
}
