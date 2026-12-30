import { ServiceLanding, serviceMetadata } from "@/components/ServiceLanding";
import { serviceLine } from "@/lib/services";

const s = serviceLine("jet");
export const metadata = serviceMetadata(s);
// Confirmed one ways on this page come from the desk, live.
export const dynamic = "force-dynamic";

export default function Page() {
  return <ServiceLanding s={s} />;
}
