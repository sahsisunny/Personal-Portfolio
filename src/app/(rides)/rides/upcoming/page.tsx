import { notFound, permanentRedirect } from "next/navigation";
import { isFeatureEnabled } from "@/lib/data";

export default function UpcomingRidesRedirectPage() {
  if (!isFeatureEnabled("rides")) {
    notFound();
  }

  permanentRedirect("/rides/checklist");
}
