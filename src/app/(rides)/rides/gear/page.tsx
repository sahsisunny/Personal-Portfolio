import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getGearItems, isFeatureEnabled } from "@/lib/data";
import { GearShowcase } from "@/components/rides/gear-showcase";
import { ScrambleText } from "@/components/ui/scramble-text";

const BASE_URL = "https://sunnysahsi.com";

export const metadata: Metadata = {
  title: "Touring Gear & Loadout | Solo Motorcycle Expeditions",
  description:
    "Armour, helmets, waterproof luggage, electronics and survival tools tested across 11,700 km of solo motorcycle touring by Sunny Sahsi.",
  keywords: [
    "Motorcycle Touring Gear India",
    "Rynox Riding Jacket",
    "ViaTerra Saddlebags",
    "SMK Modular Helmet",
    "Ladakh Packing List",
    "Sunny Sahsi Gear",
  ],
  authors: [{ name: "Sunny Sahsi", url: BASE_URL }],
  alternates: {
    canonical: `${BASE_URL}/rides/gear`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://sunnysahsi.com/rides/gear",
    siteName: "Sunny Sahsi · On Two Wheels",
    title: "Touring Gear & Loadout | Solo Motorcycle Expeditions",
    description:
      "Armour, helmets, waterproof luggage, electronics and survival tools tested across 11,700 km of solo motorcycle touring by Sunny Sahsi.",
    images: [
      {
        url: "/og/rides.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Touring Gear & Field Loadout — Sunny Sahsi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Touring Gear & Loadout | Solo Motorcycle Expeditions",
    description:
      "Armour, helmets, waterproof luggage, electronics and survival tools tested across 11,700 km of solo motorcycle touring by Sunny Sahsi.",
    creator: "@sahsisunny",
    site: "@sahsisunny",
    images: ["/og/rides.png"],
  },
};

export default function GearPage() {
  if (!isFeatureEnabled("rides")) {
    notFound();
  }

  const gearItems = getGearItems();

  const gearJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Touring Gear & Field Loadout | Sunny Sahsi",
    description:
      "Armour, helmets, waterproof luggage, electronics and survival tools tested across solo motorcycle touring in India.",
    url: `${BASE_URL}/rides/gear`,
    image: `${BASE_URL}/og/rides.png`,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${BASE_URL}/#website` },
    author: { "@id": `${BASE_URL}/#person` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: gearItems.length,
      itemListElement: gearItems.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
      })),
    },
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Rides", item: `${BASE_URL}/rides` },
      { "@type": "ListItem", position: 3, name: "Gear", item: `${BASE_URL}/rides/gear` },
    ],
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gearJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      {/* Editorial Armory Hero with 35 KG Weight Distribution Schematic */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-16 border-b border-border space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
              03 / Loadout Armory · {gearItems.length} Items
            </span>
            <h1 className="font-display text-5xl sm:text-7xl lg:text-[6.5rem] font-bold uppercase tracking-[0.02em] leading-[0.9] text-text">
              Touring Gear &amp; Field Loadout
            </h1>
            <p className="font-serif italic text-lg sm:text-2xl text-accent-2">
              <ScrambleText text={"\u201CThere is no bad weather, only bad gear.\u201D"} durationMs={820} />
            </p>
          </div>
          <p className="lg:col-span-4 text-sm sm:text-base text-muted leading-relaxed">
            Every piece of armour, luggage, and electronics in this inventory has survived freezing Himalayan passes at 17,590 ft, coastal salt spray, and 42°C highway runs.
          </p>
        </div>

        {/* 35 KG Weight Balance Schematic Bar */}
        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
            <span className="text-muted">35 KG Load Distribution Schematic</span>
            <span className="text-accent font-bold">Total Carried · 35 KG</span>
          </div>
          <div className="flex h-3 w-full overflow-hidden border border-border bg-surface-2">
            <div className="bg-accent h-full" style={{ width: "51.4%" }} title="Saddlebags 18 kg" />
            <div className="bg-accent-2 h-full" style={{ width: "28.6%" }} title="Tail Bag 10 kg" />
            <div className="bg-dust h-full" style={{ width: "20%" }} title="Tank Bag 7 kg" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="border-l-2 border-accent pl-3.5">
              <div className="font-mono text-xs font-bold text-text">18 KG · Saddlebags</div>
              <div className="text-xs text-muted">ViaTerra Leh 70L — inflator, tools, spares mounted low.</div>
            </div>
            <div className="border-l-2 border-accent-2 pl-3.5">
              <div className="font-mono text-xs font-bold text-text">10 KG · Tail Dry Bag</div>
              <div className="text-xs text-muted">ViaTerra Element 35L — tent, sleeping bag, camp stove.</div>
            </div>
            <div className="border-l-2 border-dust pl-3.5">
              <div className="font-mono text-xs font-bold text-text">7 KG · Magnetic Tank Bag</div>
              <div className="text-xs text-muted">ViaTerra Fly 18L — permits, DJI Action 4, batteries, meds.</div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Searchable Gear Armory */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <GearShowcase initialItems={gearItems} />
      </section>

      {/* Next Chapter Strip */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <Link
          href="/rides/bike"
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-border bg-surface/60 p-8 sm:p-12 hover:border-accent transition-colors"
        >
          <div className="space-y-1">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
              Next Chapter · 02
            </span>
            <h2 className="font-display text-3xl sm:text-5xl uppercase font-bold text-text group-hover:text-accent transition-colors leading-none">
              Inspect The Meteor 350 Rig
            </h2>
          </div>
          <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-accent">
            <span>View Specs</span>
            <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
          </span>
        </Link>
      </section>
    </div>
  );
}
