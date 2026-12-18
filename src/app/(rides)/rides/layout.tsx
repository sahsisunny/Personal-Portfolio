import { notFound } from "next/navigation";
import {
  getBikeDetails,
  getRidesSection,
  getRidesSocials,
  isFeatureEnabled,
} from "@/lib/data";
import { RidesNavbar } from "@/components/layout/rides-navbar";
import { RidesFooter } from "@/components/layout/rides-footer";
import { RiderBackgroundEffects } from "@/components/rides/rider-background-effects";
import { RiderCursor } from "@/components/rides/rider-cursor";

export const metadata = {
  title: "On Two Wheels | Solo Motorcycle Touring across India",
  description:
    "Solo motorcycle adventures from Patna to Ladakh and Rameshwaram. Maps, stories, timelines and photos from the road.",
};

export default function RidesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isFeatureEnabled("rides")) {
    notFound();
  }

  const socials = getRidesSocials();
  const ridesSection = getRidesSection();
  const bike = getBikeDetails();

  return (
    <div className="rides-realm flex min-h-screen flex-col bg-bg text-text transition-colors relative overflow-x-clip">
      <RiderBackgroundEffects />
      <RiderCursor />
      <RidesNavbar />
      <main id="main-content" className="flex-1 relative z-10">
        {children}
      </main>
      <RidesFooter
        socials={socials}
        stats={ridesSection.stats}
        bikeName={bike.name}
      />
    </div>
  );
}
