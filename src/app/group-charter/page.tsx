import { ServiceLanding, serviceMetadata } from "@/components/ServiceLanding";
import { serviceLine } from "@/lib/services";

const s = serviceLine("airliner");
// Hidden service (Dec 20): page kept but out of search.
export const metadata = { ...serviceMetadata(s), robots: { index: false, follow: true } };

export default function Page() {
  return <ServiceLanding s={s} />;
}
