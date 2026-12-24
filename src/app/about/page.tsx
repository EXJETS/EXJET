import type { Metadata } from "next";
import Link from "next/link";
import { EditorialHero, ServiceTiles, ClosingCta, Ledger } from "@/components/brand/Editorial";
import { XSection } from "@/components/x/page";
import { XI } from "@/components/x/icons";
import { SERVICE_VISUALS } from "@/lib/service-visuals";
import { DESKS, inboxAddress } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "About EXJET",
  description: "EXJET is a private jet charter company based in Dallas Fort Worth, Texas: jet charter, confirmed one ways, membership, concierge, and aircraft sales and acquisitions.",
  alternates: { canonical: "/about" },
};

const PRINCIPLES: [string, string, string][] = [
  ["search", "Book online", "Search, compare and book in one place."],
  ["shield", "Verified operators", "Every operator checked before it quotes."],
  ["user", "Clear roles", "The named operator holds operational control."],
  ["mail", "One desk", "Charter, membership and sales, worked by the same team."],
];

export default function AboutPage() {
  return (
    <>
      <EditorialHero eyebrow="About EXJET" title="Private jet charter for executives." intro="Any jet, any airport, one total price. From Dallas Fort Worth." visual={SERVICE_VISUALS.charter} />

      <XSection cap="How we work" title="Four principles">
        <ol className="x-how x-h4">
          {PRINCIPLES.map(([i, t, d], n) => <li key={t}><span className="x-ic"><XI n={i} /></span><small>{String(n + 1).padStart(2, "0")}</small><h3>{t}</h3><p>{d}</p></li>)}
        </ol>
      </XSection>

      <XSection cap="Jet charter" title="By the numbers">
        <Ledger items={[
          { figure: "5", label: "Aircraft classes, light to ultra long range" },
          { figure: "4", label: "Services, one desk" },
          { figure: "1", label: "Total price, taxes included" },
          { figure: "$0", label: "To request a quote" },
        ]} />
      </XSection>

      <XSection cap="Operational control" title="EXJET is not an air carrier" mist>
        <div className="x-mgrid">
          <div>
            <p style={{ fontSize: 15, lineHeight: 1.6, maxWidth: 560 }}>The Part 135 operator named on your quote operates each flight and holds operational control. EXJET arranges the charter as broker and runs the desk.</p>
            <Link href="/legal/marketplace" className="x-lnk" style={{ marginTop: 16 }}>Broker disclosure<XI n="cr" style={{ width: 16, height: 16 }} /></Link>
          </div>
          <dl className="x-apply x-kv" style={{ position: "static" }}>
            {DESKS.map((d) => <div key={d.label}><dt>{d.label}</dt><dd><a href={`mailto:${inboxAddress(d.inbox)}`}>{inboxAddress(d.inbox)}</a></dd></div>)}
            <div><dt>Based in</dt><dd>Dallas Fort Worth, Texas</dd></div>
          </dl>
        </div>
      </XSection>

      <XSection cap="Services" title="Every service. One desk."><ServiceTiles /></XSection>
      <ClosingCta />
    </>
  );
}
