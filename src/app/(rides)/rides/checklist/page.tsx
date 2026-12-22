import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getRideChecklist, getRidesSocials, isFeatureEnabled } from "@/lib/data";
import { RideChecklistView } from "@/components/rides/ride-checklist-view";
import { ScrambleText } from "@/components/ui/scramble-text";
import { InstagramIcon, YoutubeIcon, TwitterIcon } from "@/components/ui/icons";

const BASE_URL = "https://sunnysahsi.com";

export const metadata: Metadata = {
  title: "Ride Checklist | On Two Wheels",
  description:
    "Motorcycle bucket list and completed expedition checklist across India and beyond — Ladakh, Rameshwaram, Spiti, Nepal, Seven Sisters, Gujarat, Mumbai, and Goa.",
  keywords: [
    "India Motorcycle Bucket List",
    "Ladakh Spiti Ride Checklist",
    "Solo Touring Routes India",
    "On Two Wheels Checklist",
    "Sunny Sahsi",
  ],
  authors: [{ name: "Sunny Sahsi", url: BASE_URL }],
  alternates: {
    canonical: `${BASE_URL}/rides/checklist`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://sunnysahsi.com/rides/checklist",
    siteName: "Sunny Sahsi · On Two Wheels",
    title: "Ride Checklist | On Two Wheels",
    description:
      "Motorcycle bucket list and completed expedition checklist across India and beyond — Ladakh, Rameshwaram, Spiti, Nepal, Seven Sisters, Gujarat, Mumbai, and Goa.",
    images: [
      {
        url: "/og/rides.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Ride Checklist — On Two Wheels by Sunny Sahsi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ride Checklist | On Two Wheels",
    description:
      "Motorcycle bucket list and completed expedition checklist across India and beyond — Ladakh, Rameshwaram, Spiti, Nepal, Seven Sisters, Gujarat, Mumbai, and Goa.",
    creator: "@sahsisunny",
    site: "@sahsisunny",
    images: ["/og/rides.png"],
  },
};

export default function RideChecklistPage() {
  if (!isFeatureEnabled("rides")) {
    notFound();
  }

  const checklistItems = getRideChecklist();
  const socials = getRidesSocials();

  const checklistJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Ride Checklist | On Two Wheels",
    description:
      "Bucket list and completed solo motorcycle routes across India and neighboring regions.",
    url: `${BASE_URL}/rides/checklist`,
    numberOfItems: checklistItems.length,
    itemListElement: checklistItems.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.title,
    })),
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Rides", item: `${BASE_URL}/rides` },
      { "@type": "ListItem", position: 3, name: "Checklist", item: `${BASE_URL}/rides/checklist` },
    ],
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(checklistJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      {/* Editorial Mission Control Hero */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-12 space-y-5">
        <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
          04 / Mission Control · Route Logbook
        </span>
        <h1 className="font-display text-5xl sm:text-7xl lg:text-[6.5rem] font-bold uppercase tracking-[0.02em] leading-[0.9] text-text">
          Ride Checklist
        </h1>
        <p className="font-serif italic text-lg sm:text-2xl text-accent-2 max-w-2xl">
          &ldquo;<ScrambleText text="Some highways are behind the mirrors; the rest are pinned on the map." durationMs={920} />&rdquo;
        </p>
        <p className="text-sm sm:text-base text-muted max-w-2xl leading-relaxed">
          Every major circuit on my two-wheel list across India and neighboring borders — tracking rides already logged on the Meteor 350 and the highways still ahead.
        </p>
      </section>

      {/* Interactive Checklist Ledger */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-20">
        <RideChecklistView items={checklistItems} />
      </section>

      {/* Social Dispatch Strip */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="border border-border bg-surface/60 p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
              On The Road
            </span>
            <h2 className="font-display text-3xl sm:text-5xl uppercase font-bold text-text leading-none">
              Follow When Wheels Roll
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            {socials.instagram && (
              <a
                href={socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="ride-btn-hud inline-flex items-center gap-2 border border-border bg-bg px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-text hover:border-accent hover:text-accent rides-chamfer-sm"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Instagram</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            {socials.x && (
              <a
                href={socials.x}
                target="_blank"
                rel="noreferrer"
                className="ride-btn-hud inline-flex items-center gap-2 border border-border bg-bg px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-text hover:border-accent-2 hover:text-accent-2 rides-chamfer-sm"
              >
                <TwitterIcon className="w-4 h-4" />
                <span>X</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
            {socials.youtube && (
              <a
                href={socials.youtube}
                target="_blank"
                rel="noreferrer"
                className="ride-btn-hud inline-flex items-center gap-2 bg-accent text-accent-contrast px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] rides-chamfer-sm"
              >
                <YoutubeIcon className="w-4 h-4" />
                <span>YouTube</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
