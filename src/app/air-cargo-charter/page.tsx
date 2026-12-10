import { ServiceLanding, serviceMetadata } from "@/components/ServiceLanding";
import { serviceLine } from "@/lib/services";

const s = serviceLine("cargo");
export const metadata = serviceMetadata(s);

export default function Page() {
  return <ServiceLanding s={s} />;
}
