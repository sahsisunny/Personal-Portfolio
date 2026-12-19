import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListChecks } from "lucide-react";
import { getRideChecklist, getRidesSocials, isFeatureEnabled } from "@/lib/data";
import { RideChecklistView } from "@/components/rides/ride-checklist-view";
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
    <div className="space-y-14 sm:space-y-16 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(checklistJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-surface via-surface-2/40 to-bg py-16 sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-topo-pattern opacity-25 -z-10"
        />

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider text-accent">
            <ListChecks className="w-3.5 h-3.5" />
            <span>BUCKET LIST &amp; ROUTE LOGBOOK</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-wider text-text">
            Ride Checklist
          </h1>

          <p className="font-serif italic text-xl sm:text-2xl text-accent max-w-3xl">
            &ldquo;Some highways are behind the mirrors; the rest are pinned on the map.&rdquo;
          </p>

          <p className="text-base sm:text-lg text-muted max-w-3xl leading-relaxed">
            Every major circuit on my two-wheel list across India and neighboring borders — tracking the rides already logged on the Meteor 350 and the routes still waiting ahead.
          </p>
        </div>
      </section>

      {/* Interactive Filterable Checklist */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <RideChecklistView items={checklistItems} />
      </section>

      {/* Follow Dispatches CTA */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-6 pt-4">
        <div className="space-y-2">
          <span className="text-xs font-mono text-accent uppercase tracking-widest font-semibold block">
            ON THE ROAD
          </span>
          <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-wide text-text font-bold">
            Follow Along When Wheels Roll
          </h2>
          <p className="text-sm text-muted max-w-lg mx-auto">
            Clips, route notes, and raw riding logs whenever the next circuit gets checked off.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 pt-2">
          {socials.instagram && (
            <a
              href={socials.instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-text hover:border-accent hover:text-accent transition-colors shadow-xs"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>Instagram Reels</span>
            </a>
          )}
          {socials.x && (
            <a
              href={socials.x}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-text hover:border-accent hover:text-accent transition-colors shadow-xs"
            >
              <TwitterIcon className="w-4 h-4" />
              <span>X Dispatches</span>
            </a>
          )}
          {socials.youtube && (
            <a
              href={socials.youtube}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-xs font-mono uppercase tracking-wider text-text hover:border-accent hover:text-accent transition-colors shadow-xs"
            >
              <YoutubeIcon className="w-4 h-4" />
              <span>YouTube Logs</span>
            </a>
          )}
        </div>
      </section>
    </div>
  );
}
