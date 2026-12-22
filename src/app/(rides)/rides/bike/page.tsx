import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getBikeDetails, getRides, isFeatureEnabled } from "@/lib/data";
import { ScrambleText } from "@/components/ui/scramble-text";

const BASE_URL = "https://sunnysahsi.com";

export const metadata: Metadata = {
  title: "The Machine | Royal Enfield Meteor 350 Touring Rig",
  description:
    "Technical specifications, touring modifications, and endurance telemetry of the Royal Enfield Meteor 350 solo expedition steed.",
  keywords: [
    "Royal Enfield Meteor 350",
    "Meteor 350 Touring Setup",
    "Motorcycle Touring Modifications India",
    "349cc J-Series Engine",
    "Sunny Sahsi Bike",
  ],
  authors: [{ name: "Sunny Sahsi", url: BASE_URL }],
  alternates: {
    canonical: `${BASE_URL}/rides/bike`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://sunnysahsi.com/rides/bike",
    siteName: "Sunny Sahsi · On Two Wheels",
    title: "The Machine | Royal Enfield Meteor 350 Touring Rig",
    description:
      "Technical specifications, touring modifications, and endurance telemetry of the Royal Enfield Meteor 350 solo expedition steed.",
    images: [
      {
        url: "/og/rides.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Royal Enfield Meteor 350 Touring Rig — Sunny Sahsi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "The Machine | Royal Enfield Meteor 350 Touring Rig",
    description:
      "Technical specifications, touring modifications, and endurance telemetry of the Royal Enfield Meteor 350 solo expedition steed.",
    creator: "@sahsisunny",
    site: "@sahsisunny",
    images: ["/og/rides.png"],
  },
};

export default function BikePage() {
  if (!isFeatureEnabled("rides")) {
    notFound();
  }

  const bike = getBikeDetails();
  const rides = getRides();

  const bikeJsonLd = {
    "@context": "https://schema.org",
    "@type": "Vehicle",
    name: bike.name,
    brand: { "@type": "Brand", name: "Royal Enfield" },
    model: bike.name,
    description:
      "Touring-modified Royal Enfield Meteor 350 Stellar Black used for solo cross-country motorcycle expeditions across India.",
    url: `${BASE_URL}/rides/bike`,
    image: `${BASE_URL}/images/rides/meteor-350.webp`,
    vehicleEngine: {
      "@type": "EngineSpecification",
      engineDisplacement: { "@type": "QuantitativeValue", value: bike.displacement },
    },
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Rides", item: `${BASE_URL}/rides` },
      { "@type": "ListItem", position: 3, name: "The Machine", item: `${BASE_URL}/rides/bike` },
    ],
  };

  const specRows = [
    { label: "Engine", value: bike.engine, note: "Counterbalanced SOHC single cylinder tuned for zero handlebar buzz." },
    { label: "Output", value: `${bike.power} · ${bike.torque}`, note: "90% of peak torque on tap from 2,400 RPM for loaded mountain climbs." },
    { label: "Gearbox", value: bike.transmission || "5-Speed Constant Mesh", note: "Light-pull wet multi-plate clutch with heel-toe shifter." },
    { label: "Fuel & Range", value: `${bike.fuelCapacity} · ${bike.rangeKm}`, note: "Closed-loop EFI averaging 32–35 km/L across remote stretches." },
    { label: "Ergonomics", value: bike.seatHeight ? `${bike.seatHeight} Seat · ${bike.groundClearance} Clearance` : "765mm Seat · 170mm Clearance", note: "Low center of gravity for confident footing in slush and gravel." },
    { label: "Chassis & Weight", value: `${bike.weight}`, note: bike.chassis || "Twin downtube spine frame built for crosswind stability." },
    { label: "Suspension", value: bike.suspension || "41mm Forks · Twin Emulsion Rear", note: "6-step preload rear shocks dialed for 35 kg of touring luggage." },
    { label: "Braking", value: bike.brakes, note: "Bosch dual-channel ABS with ByBre floating calipers." },
    { label: "Wheels & Tires", value: bike.tires, note: "19-inch front alloy glides over potholes; tubeless tires prevent sudden deflation." },
  ];

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(bikeJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      {/* Full-Bleed Machine Showcase Hero */}
      <section className="relative min-h-[calc(100svh-6rem)] md:min-h-[calc(100svh-3.5rem)] flex flex-col justify-end overflow-hidden border-b border-border bg-[#05080B]">
        <Image
          src={bike.image}
          alt={bike.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, #05080B 0%, rgba(5,8,11,0.72) 48%, rgba(5,8,11,0.35) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-28 pb-10 space-y-5">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.22em]">
            <span className="bg-[#F5B700] text-[#05080B] px-2.5 py-1 font-bold">
              02 / The Machine
            </span>
            <span className="text-[#6CE5E8]">{bike.displacement} SOHC J-Series</span>
            <span className="text-white/60">Stellar Black</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Expedition Ready
            </span>
          </div>

          <h1 className="font-display text-5xl sm:text-7xl lg:text-[6.5rem] font-bold uppercase tracking-[0.02em] leading-[0.9] text-white">
            {bike.name}
          </h1>

          <p className="font-serif italic text-lg sm:text-2xl text-white/80 max-w-2xl">
            &ldquo;<ScrambleText text={bike.tagline} durationMs={860} />&rdquo;
          </p>
        </div>

        {/* Bottom pinned telemetry row */}
        <div className="relative z-10 border-t border-white/15 bg-[#05080B]/85 backdrop-blur-md">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10">
            {bike.telemetryStats.map((stat, idx) => (
              <div key={idx} className="py-5 px-4 first:pl-0">
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/50">
                  {stat.label}
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-[#F5B700] tabular-nums mt-0.5">
                  {stat.value}
                </div>
                {stat.subtext && (
                  <div className="text-[11px] text-white/55 mt-0.5">{stat.subtext}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architectural Specification Ledger */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="section-header-depth grid grid-cols-1 lg:grid-cols-12 gap-6 pb-10 border-b border-border items-end">
          <div className="lg:col-span-7">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
              Blueprint
            </span>
            <h2 className="section-header-title font-display text-4xl sm:text-6xl uppercase font-bold tracking-[0.02em] text-text mt-1 leading-none">
              Technical Specifications
            </h2>
          </div>
          <p className="section-header-sub lg:col-span-5 text-sm text-muted leading-relaxed">
            {bike.description}
          </p>
        </div>

        <div className="divide-y divide-border border-b border-border">
          {specRows.map((row, idx) => (
            <div
              key={row.label}
              className="ride-scroll-reveal grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 py-5 sm:py-6 hover:bg-surface/60 px-2 sm:px-4 -mx-2 sm:-mx-4 transition-colors items-baseline"
            >
              <div className="md:col-span-3 flex items-baseline gap-4">
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-xs uppercase tracking-[0.18em] text-accent font-bold">
                  {row.label}
                </span>
              </div>
              <div className="md:col-span-4 text-sm sm:text-base font-semibold text-text">
                {row.value}
              </div>
              <div className="md:col-span-5 text-sm text-muted leading-relaxed">
                {row.note}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why This Machine — Monumental Numbered Split */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-20 sm:pb-28">
        <div className="section-header-depth pb-10 border-b border-border">
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent-2">
            Touring Philosophy
          </span>
          <h2 className="section-header-title font-display text-4xl sm:text-6xl uppercase font-bold tracking-[0.02em] text-text mt-1 leading-none">
            Why The Meteor 350
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 border-b border-l border-border">
          {bike.whyThisBike.map((reason, idx) => (
            <div
              key={idx}
              className="ride-scroll-reveal border-r border-t border-border p-8 sm:p-10 space-y-4 hover:bg-surface/55 transition-colors"
            >
              <span className="font-display text-5xl font-bold text-accent/90 tabular-nums leading-none block">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <p className="text-sm sm:text-base text-muted leading-relaxed">{reason}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Touring Modifications Ledger */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-20 sm:pb-28">
        <div className="section-header-depth pb-10 border-b border-border">
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
            Custom Rigging
          </span>
          <h2 className="section-header-title font-display text-4xl sm:text-6xl uppercase font-bold tracking-[0.02em] text-text mt-1 leading-none">
            Touring Modifications
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-b border-l border-border">
          {bike.modifications.map((mod, idx) => (
            <div
              key={idx}
              className="ride-scroll-reveal border-r border-t border-border p-6 sm:p-8 flex flex-col justify-between gap-4 hover:bg-surface/60 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                  <span className="text-accent-2 font-bold">{mod.category}</span>
                  <span className="text-muted tabular-nums">
                    MOD · {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="font-display text-2xl uppercase font-bold text-text leading-tight">
                  {mod.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{mod.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Proven Expeditions Strip */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="border border-border bg-surface/60 p-8 sm:p-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
                Proven On Asphalt &amp; Gravel
              </span>
              <h2 className="font-display text-3xl sm:text-5xl uppercase font-bold text-text leading-none mt-1">
                11,700 KM Logged On This Rig
              </h2>
            </div>
            <Link
              href="/rides/gear"
              className="ride-btn-hud inline-flex items-center gap-2 bg-accent text-accent-contrast px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-[0.16em] rides-chamfer-sm self-start md:self-auto"
            >
              <span>Inspect Loadout</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            {rides.map((r) => (
              <Link
                key={r.id}
                href={`/rides/${r.slug}`}
                className="ride-btn-hud inline-flex items-center gap-2 border border-border bg-bg px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-text hover:border-accent hover:text-accent"
              >
                <span>{r.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
