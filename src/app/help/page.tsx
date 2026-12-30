import type { Metadata } from "next";
import { TAX_LINE } from "@/lib/pricing";
import { NOTICE_FAQ, PAY_LINE } from "@/lib/booking-terms";
import Link from "next/link";
import { XI } from "@/components/x/icons";
import { CharterBand } from "@/components/x/page";
import { CONCIERGE_SHOWN } from "@/lib/site-services";

export const metadata: Metadata = {
  title: "Help center",
  description: "Answers about flying with EXJET: booking, bags, pets, ID and safety, FBOs, payment and cancellation.",
  alternates: { canonical: "/help" },
};

const ALL_GROUPS: { id: string; title: string; faqs: [string, string][] }[] = [
  {
    id: "booking", title: "Booking",
    faqs: [
      ["How do I book a jet?", "Enter your route, date, travelers and bags, then choose a departure and cabin. Pick the aircraft, add traveler details and send the request. The operator confirms and you pay the total shown."],
      [NOTICE_FAQ.q, NOTICE_FAQ.a],
      ["Can I book one way, round trip or multi city?", "Yes. All three are in the booking box."],
      ["Who operates my flight?", "The FAA certificated Part 135 operator, or foreign equivalent, named on your quote. EXJET does not operate aircraft or hold operational control."],
      ["What is a confirmed one way?", "An aircraft already flying a set route on a set date. You book the whole cabin at a firm price once the operator confirms."],
    ],
  },
  {
    id: "bags", title: "Bags",
    faqs: [
      ["How many bags can I bring?", "It depends on the aircraft's hold. Set carry on, checked, ski gear, golf bags and oversize items when you search, and only aircraft that fit are offered."],
      ["What counts as oversize?", "Bikes, instrument cases, crates and anything longer than a golf bag. Add them so the operator can confirm space."],
      ["Are there weight limits?", "Checked bags up to 50 lb each are planned by default. Heavier bags are confirmed by the operator before departure."],
    ],
  },
  {
    id: "pets", title: "Pets",
    faqs: [
      ["Can my pet fly in the cabin?", "Most operators accept pets in the cabin. Add pets to your request and the operator confirms on your quote."],
      ["What do pets need?", "A health certificate for international trips and some states. The trip desk tells you what your route needs."],
    ],
  },
  {
    id: "id", title: "ID and safety",
    faqs: [
      ["What ID do I need?", "Government photo ID for every adult. Names must match the ID exactly: TSA Secure Flight checks them. Passports for international flights."],
      ["Who flies me?", "A Part 135 certificated operator, named before you pay. Its third party safety audit is shown when the operator shares it."],
      ["Why do I confirm my email and phone?", "A request is sent only once both codes are confirmed. This protects travelers and operators."],
    ],
  },
  {
    id: "fbos", title: "FBOs",
    faqs: [
      ["Where do I go on the day?", "The private terminal (FBO) named on your trip confirmation. No security lines. Arrive 15 minutes before departure."],
      ["Can I drive to the aircraft?", "At most FBOs, yes. The operator confirms on your trip."],
    ],
  },
  {
    id: "concierge", title: "Hotels, cars and chauffeur",
    faqs: [
      ["Can EXJET arrange my hotel, car or driver?", "Yes. Choose Hotels, Cars or Chauffeur above the search, or Around this trip on your trip, and say what you want. The desk comes back with options."],
      ["How are they priced?", "Each option shows the provider's own price and terms before you confirm. Nothing is held or charged by sending a request."],
      ["Which cars and chauffeur vehicles?", "Model year 2022 or newer. Rental cars are luxury, performance and exotic only. Chauffeur vehicles come from an accepted list of executive sedans, SUVs and vans."],
      ["What is a trip bundle?", "The jet plus any of a hotel, rental car and chauffeur, sent as one request. Choose Bundle above the search, Add to this trip when you book, or Add the full bundle on your trip."],
      ["Is a bundle priced as a package?", "No package price is set. Each part comes back with its own price and terms, and you confirm any part on its own."],
      ["Who replies?", "The charter desk, from charter@exjet.com, so the flight and everything around it sit with one team."],
    ],
  },
  {
    id: "sales", title: "Aircraft sales",
    faqs: [
      ["Does EXJET sell aircraft?", "Yes. Private sales and buyer searches, handled in confidence by the sales desk at sales@exjet.com."],
      ["What is the fee?", "$150,000 flat or 2% of the price, whichever is greater, due only if the sale closes."],
    ],
  },
  {
    id: "payment", title: "Payment and cancellation",
    faqs: [
      ["What taxes apply?", TAX_LINE],
      ["How do I pay?", `${PAY_LINE} The total is shown before you confirm, taxes included. The test version of this site does not take payments.`],
      ["What is the cancellation policy?", "Cancellation follows the operator's terms for your trip, shown with each quote before you accept."],
    ],
  },
  {
    id: "account", title: "Account",
    faqs: [
      ["Do I need to be 18?", "Yes. You must be 18 or older to create an account."],
      ["How do I delete my account?", "Go to Account, then Privacy, and request deletion. Some records are kept as the law requires."],
    ],
  },
];
// Dec 25 2026: the hotels, cars and chauffeur answers are hidden with the concierge.
const GROUPS = ALL_GROUPS.filter((g) => CONCIERGE_SHOWN || g.id !== "concierge");

export default function HelpPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) => g.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }))),
  };
  return (
    <>
      <div className="x-wrap x-pg">
        <div className="x-ph2"><div className="x-cap">Help</div><h1>Before you fly</h1><p>Bags, pets, ID, FBOs, booking and payment.</p></div>
        <nav className="x-chips" aria-label="Help topics">{GROUPS.map((g) => <a key={g.id} href={`#${g.id}`}>{g.title}</a>)}</nav>
        <div className="x-help">
          {GROUPS.map((g) => (
            <section key={g.id} id={g.id} className="x-blk" style={{ scrollMarginTop: 80 }}>
              <h2>{g.title}</h2>
              <div className="x-faq">{g.faqs.map(([q, a]) => <details key={q}><summary>{q}<XI n="cd" className="x-i x-cd" /></summary><p>{a}</p></details>)}</div>
            </section>
          ))}
          <p className="x-note"><XI n="mail" />Still need help? <Link href="/contact" className="x-lnk">Contact the trip desk</Link></p>
        </div>
      </div>
      <CharterBand />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
