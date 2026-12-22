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
import { RideScrollProgress } from "@/components/rides/ride-scroll-progress";
import { RideEntryBoot } from "@/components/rides/ride-entry-boot";

export const metadata = {
  title: {
    default: "On Two Wheels | Solo Motorcycle Touring across India",
    template: "%s | Sunny Sahsi",
  },
  description:
    "Solo motorcycle adventures from Patna to Ladakh and Rameshwaram. Maps, stories, timelines and photos from the road.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Sunny Sahsi · On Two Wheels",
    images: [
      {
        url: "/og/rides.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "On Two Wheels — Solo Motorcycle Touring across India",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@sahsisunny",
    site: "@sahsisunny",
    images: ["/og/rides.png"],
  },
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
    <div
      data-theme-realm="rides"
      className="dark rides-realm flex min-h-screen flex-col bg-bg text-text transition-colors relative overflow-x-clip"
    >
      <RideEntryBoot />
      <RideScrollProgress />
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
