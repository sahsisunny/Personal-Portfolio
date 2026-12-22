import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Clock,
  Bike,
} from "lucide-react";
import {
  getRidesSection,
  getRidesSocials,
  getBikeDetails,
  getRideChecklist,
} from "@/lib/data";
import { getAllRidePosts, hasFullRideJournal } from "@/lib/mdx";
import { InstagramIcon, YoutubeIcon, TwitterIcon } from "@/components/ui/icons";
import { IndiaRoutesMapClient } from "@/components/rides/india-routes-map-client";
import { ScrambleText } from "@/components/ui/scramble-text";
import { MagneticWrapper } from "@/components/ui/magnetic-wrapper";

const RIDES_OG_IMAGE = {
  url: "/og/rides.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "On Two Wheels — Solo Motorcycle Touring across India by Sunny Sahsi",
};

export const metadata: Metadata = {
  title: "On Two Wheels | Solo Motorcycle Touring across India",
  description:
    "Solo motorcycle expeditions from Patna to Ladakh and Rameshwaram. Route maps, waypoints, telemetry, and stories by Sunny Sahsi on a Royal Enfield Meteor 350.",
  keywords: [
    "Sunny Sahsi Rides",
    "Solo Motorcycle Touring India",
    "Patna to Ladakh Bike Ride",
    "Bangalore to Rameshwaram Ride",
    "Royal Enfield Meteor 350 Touring",
    "Kolli Hills 70 Hairpin Bends",
    "Indian Motorcycle Travel Blog",
  ],
  authors: [{ name: "Sunny Sahsi", url: "https://sunnysahsi.com" }],
  creator: "Sunny Sahsi",
  publisher: "Sunny Sahsi",
  alternates: {
    canonical: "https://sunnysahsi.com/rides",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://sunnysahsi.com/rides",
    siteName: "Sunny Sahsi · On Two Wheels",
    title: "On Two Wheels | Solo Motorcycle Touring across India",
    description:
      "Solo motorcycle expeditions from Patna to Ladakh and Rameshwaram. Route maps, waypoints, telemetry, and stories by Sunny Sahsi on a Royal Enfield Meteor 350.",
    images: [RIDES_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "On Two Wheels | Solo Motorcycle Touring across India",
    description:
      "Solo motorcycle expeditions from Patna to Ladakh and Rameshwaram. Route maps, waypoints, telemetry, and stories by Sunny Sahsi on a Royal Enfield Meteor 350.",
    creator: "@sahsisunny",
    site: "@sahsisunny",
    images: ["/og/rides.png"],
  },
};

export default function RidesLandingPage() {
  const ridesData = getRidesSection();
  const socials = getRidesSocials();
  const bike = getBikeDetails();
  const checklist = getRideChecklist();
  const checklistDoneCount = checklist.filter((item) => item.completed).length;
  const allRidePosts = getAllRidePosts();
  const journalStatusBySlug = new Map(
    allRidePosts.map((p) => [p.frontmatter.slug, hasFullRideJournal(p.content)])
  );
  const fullJournalCount = ridesData.rides.filter((r) =>
    journalStatusBySlug.get(r.slug)
  ).length;
  const maxRideDistance = Math.max(1, ...ridesData.rides.map((r) => r.distanceKm ?? 0));

  const flagshipRide = ridesData.rides[0];

  const statsList = [
    ridesData.stats.totalDistanceKm
      ? { label: "Distance", value: `${ridesData.stats.totalDistanceKm.toLocaleString()} km` }
      : null,
    ridesData.stats.totalRides
      ? { label: "Ride Legs", value: `${ridesData.stats.totalRides}` }
      : null,
    ridesData.stats.statesCrossed
      ? { label: "States", value: `${ridesData.stats.statesCrossed}` }
      : null,
    ridesData.stats.highestPointMeters
      ? { label: "Peak Alt", value: `${ridesData.stats.highestPointMeters.toLocaleString()} m` }
      : null,
    ridesData.stats.totalRideDays
      ? { label: "Days Out", value: `${ridesData.stats.totalRideDays}` }
      : null,
  ].filter((s): s is { label: string; value: string } => s !== null);

  const BASE_URL = "https://sunnysahsi.com";
  const ridesCollectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "On Two Wheels | Solo Motorcycle Touring across India",
    description: "Solo motorcycle adventures across India by Sunny Sahsi.",
    url: `${BASE_URL}/rides`,
    inLanguage: "en-IN",
    image: `${BASE_URL}/og/rides.png`,
    isPartOf: { "@id": `${BASE_URL}/#website` },
    author: { "@id": `${BASE_URL}/#person` },
    hasPart: ridesData.rides.map((r) => ({
      "@type": "TouristTrip",
      name: r.title,
      description: r.summary,
      url: `${BASE_URL}/rides/${r.slug}`,
      image: `${BASE_URL}/og/rides.png`,
      touristType: "Solo Motorcycle Touring",
      provider: { "@id": `${BASE_URL}/#person` },
    })),
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Rides", item: `${BASE_URL}/rides` },
    ],
  };

  return (
    <div className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ridesCollectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      {/* ── 00. FULL-BLEED CINEMA HERO ── */}
      <section className="relative min-h-[calc(100svh-6rem)] md:min-h-[calc(100svh-3.5rem)] flex flex-col justify-between overflow-hidden border-b border-border bg-[#05080B]">
        <Image
          src="/images/rides/ladakh-hero.jpg"
          alt="Solo motorcycle expedition across the high Himalayan passes of Ladakh"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_42%] opacity-65"
        />

        {/* Editorial dark carbon gradient scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, #05080B 0%, rgba(5,8,11,0.72) 42%, rgba(5,8,11,0.32) 78%, rgba(5,8,11,0.6) 100%)",
          }}
        />

        {/* Top right coordinate strip */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-white/75">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#F5B700]" />
            <span>Solo Expedition Logbook · India</span>
          </span>
          <span className="hidden sm:inline text-[#6CE5E8]">
            34.1526° N · 77.5771° E
          </span>
        </div>

        {/* Main monumental bottom-anchored title + actions */}
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-24 pb-10 sm:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="font-serif italic text-lg sm:text-2xl text-[#6CE5E8]">
                &ldquo;<ScrambleText text={ridesData.page.tagline} durationMs={860} />&rdquo;
              </p>
              <h1 className="font-display text-6xl sm:text-8xl lg:text-[7.5rem] font-bold uppercase tracking-[0.02em] leading-[0.88] text-white">
                {ridesData.page.title}
              </h1>
              <p className="max-w-xl text-sm sm:text-base text-white/75 leading-relaxed pt-1">
                {ridesData.page.intro}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-3">
              <MagneticWrapper className="w-full sm:w-auto">
                <a
                  href="#expeditions"
                  className="ride-btn-hud flex w-full sm:w-auto items-center justify-between gap-6 bg-[#F5B700] text-[#05080B] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.18em] rides-chamfer"
                >
                  <span>Explore Expeditions</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </MagneticWrapper>

              <div className="flex flex-wrap lg:justify-end gap-2">
                <Link
                  href="/rides/bike"
                  className="ride-btn-hud border border-white/25 bg-[#05080B]/60 backdrop-blur-md px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white hover:border-[#F5B700] hover:text-[#F5B700]"
                >
                  Machine
                </Link>
                <Link
                  href="/rides/gear"
                  className="ride-btn-hud border border-white/25 bg-[#05080B]/60 backdrop-blur-md px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white hover:border-[#6CE5E8] hover:text-[#6CE5E8]"
                >
                  Loadout
                </Link>
                <Link
                  href="/rides/checklist"
                  className="ride-btn-hud border border-white/25 bg-[#05080B]/60 backdrop-blur-md px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white hover:border-[#F5B700] hover:text-[#F5B700]"
                >
                  Checklist
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom-docked Telemetry Bar */}
        {statsList.length > 0 && (
          <div className="relative z-10 border-t border-white/15 bg-[#05080B]/80 backdrop-blur-md">
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 divide-x divide-white/10">
              {statsList.map((st, idx) => (
                <div key={idx} className="py-4 px-4 first:pl-0">
                  <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/50">
                    {st.label}
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[#F5B700] tracking-wide tabular-nums mt-0.5">
                    {st.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── 01. ASYMMETRIC EXPEDITION DOSSIER ── */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <div className="section-header-depth flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-border">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
              01 / Dossier
            </span>
            <h2 className="section-header-title font-display text-4xl sm:text-6xl uppercase font-bold tracking-[0.02em] text-text mt-1 leading-none">
              Rig, Loadout &amp; Routes
            </h2>
          </div>
          <p className="section-header-sub text-sm text-muted max-w-sm">
            Every expedition runs on a single counterbalanced 349cc machine, minimal packing, and open highway maps.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-border">
          {/* Left Flagship Feature Plate */}
          {flagshipRide && (
            <Link
              href={`/rides/${flagshipRide.slug}`}
              className="ride-scroll-reveal group relative lg:col-span-7 min-h-[380px] sm:min-h-[480px] lg:border-r border-border overflow-hidden bg-[#05080B]"
            >
              <Image
                src={flagshipRide.coverImage}
                alt={flagshipRide.title}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-85"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#05080B] via-[#05080B]/35 to-transparent"
              />
              <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em]">
                  <span className="bg-[#F5B700] text-[#05080B] px-2.5 py-1 font-bold">
                    Flagship Run
                  </span>
                  <span className="text-white/80">
                    {flagshipRide.distanceKm?.toLocaleString()} km
                  </span>
                </div>

                <div className="space-y-3">
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#6CE5E8]">
                    {flagshipRide.origin} → {flagshipRide.destination}
                  </p>
                  <h3 className="font-display text-4xl sm:text-5xl font-bold uppercase text-white leading-[0.94]">
                    {flagshipRide.title}
                  </h3>
                  <p className="text-sm text-white/75 max-w-lg line-clamp-2">
                    {flagshipRide.summary}
                  </p>
                  <span className="inline-flex items-center gap-2 pt-2 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#F5B700]">
                    <span>Read Dispatch</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          )}

          {/* Right Vertical Index Rows */}
          <div className="lg:col-span-5 divide-y divide-border flex flex-col">
            <Link
              href="/rides/bike"
              className="group flex-1 p-6 sm:p-8 flex flex-col justify-between hover:bg-surface/70 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                  01.A · The Machine
                </span>
                <ArrowUpRight className="w-5 h-5 text-muted group-hover:text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mt-4 space-y-1.5">
                <h3 className="font-display text-3xl uppercase font-bold text-text group-hover:text-accent transition-colors">
                  {bike.name}
                </h3>
                <p className="text-sm text-muted line-clamp-2">{bike.description}</p>
              </div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-accent-2">
                {bike.displacement} · Dual-Channel ABS · Touring Mods
              </p>
            </Link>

            <Link
              href="/rides/gear"
              className="group flex-1 p-6 sm:p-8 flex flex-col justify-between hover:bg-surface/70 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent-2">
                  01.B · Armory
                </span>
                <ArrowUpRight className="w-5 h-5 text-muted group-hover:text-accent-2 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mt-4 space-y-1.5">
                <h3 className="font-display text-3xl uppercase font-bold text-text group-hover:text-accent-2 transition-colors">
                  Gear &amp; Loadout
                </h3>
                <p className="text-sm text-muted">
                  CE Level 2 armour, ECE helmets, ViaTerra waterproof luggage, and survival tools tested across 11,700 km.
                </p>
              </div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                {ridesData.gearItems.length} Field-Verified Items · 35 kg Setup
              </p>
            </Link>

            <Link
              href="/rides/checklist"
              className="group flex-1 p-6 sm:p-8 flex flex-col justify-between hover:bg-surface/70 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                  01.C · Mission Control
                </span>
                <ArrowUpRight className="w-5 h-5 text-muted group-hover:text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <div className="mt-4 space-y-2">
                <h3 className="font-display text-3xl uppercase font-bold text-text group-hover:text-accent transition-colors">
                  Route Checklist
                </h3>
                <div className="h-[2px] w-full bg-border overflow-hidden">
                  <div
                    className="h-full bg-accent"
                    style={{
                      width: `${checklist.length > 0 ? Math.round((checklistDoneCount / checklist.length) * 100) : 0}%`,
                    }}
                  />
                </div>
              </div>
              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                <strong className="text-text">{checklistDoneCount}</strong> / {checklist.length} Circuits Checked Off
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 02. CONTINENTAL CORRIDOR MAP ── */}
      <section id="map" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-20 sm:pb-28 space-y-8">
        <div className="section-header-depth flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent-2">
              02 / Telemetry Map
            </span>
            <h2 className="section-header-title font-display text-4xl sm:text-6xl uppercase font-bold tracking-[0.02em] text-text mt-1 leading-none">
              Fanning Out From Patna
            </h2>
          </div>
          <p className="section-header-sub font-mono text-xs uppercase tracking-[0.18em] text-muted">
            {allRidePosts.length} Logged GPS Tracks · Pan &amp; Zoom
          </p>
        </div>

        <div className="border border-border bg-surface/50 p-1.5 sm:p-2">
          <IndiaRoutesMapClient
            routes={allRidePosts
              .filter((p) => p.frontmatter.coordinates && p.frontmatter.coordinates.length > 0)
              .map((p) => ({
                slug: p.frontmatter.slug,
                title: p.frontmatter.title,
                distanceKm: p.frontmatter.distanceKm,
                coordinates: p.frontmatter.coordinates as [number, number][],
              }))}
          />
        </div>
      </section>

      {/* ── 03. COMPLETED EXPEDITIONS LEDGER ── */}
      <section id="expeditions" className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 pb-20 sm:pb-28">
        <div className="section-header-depth flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-border">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
              03 / Archive
            </span>
            <h2 className="section-header-title font-display text-4xl sm:text-6xl uppercase font-bold tracking-[0.02em] text-text mt-1 leading-none">
              Completed Expeditions
            </h2>
          </div>
          <p className="section-header-sub font-mono text-xs uppercase tracking-[0.16em] text-muted">
            {ridesData.rides.length} Rides · {fullJournalCount} Full Journals
          </p>
        </div>

        <div className="divide-y divide-border border-b border-border">
          {ridesData.rides.map((ride, idx) => {
            const hasJournal = Boolean(journalStatusBySlug.get(ride.slug));
            const pct = ride.distanceKm
              ? Math.max(10, Math.round((ride.distanceKm / maxRideDistance) * 100))
              : 10;

            return (
              <Link
                key={ride.id}
                href={`/rides/${ride.slug}`}
                className="ride-scroll-reveal group grid grid-cols-1 lg:grid-cols-12 gap-6 py-8 sm:py-10 items-center hover:bg-surface/50 px-2 sm:px-4 -mx-2 sm:-mx-4 transition-colors"
              >
                {/* Index & Widescreen Cover Plate */}
                <div className="lg:col-span-4 flex items-center gap-4">
                  <span className="hidden sm:block font-mono text-xs text-muted tabular-nums w-6">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-border bg-[#05080B]">
                    <Image
                      src={ride.coverImage}
                      alt={ride.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 30vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-106"
                    />
                  </div>
                </div>

                {/* Title & Editorial Details */}
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
                    <span className="text-accent-2">
                      {ride.origin} ➔ {ride.destination}
                    </span>
                    <span className="text-border">|</span>
                    <span className={hasJournal ? "text-success font-bold" : "text-muted"}>
                      {hasJournal ? "Full Journal" : "Route Log"}
                    </span>
                  </div>

                  <h3 className="font-display text-3xl sm:text-4xl uppercase font-bold tracking-[0.02em] text-text group-hover:text-accent transition-colors leading-none">
                    {ride.title}
                  </h3>

                  <p className="text-sm text-muted line-clamp-2 max-w-xl">
                    {ride.summary}
                  </p>
                </div>

                {/* Right Telemetry & Proportional Distance Bar */}
                <div className="lg:col-span-3 flex flex-col gap-3 lg:items-end">
                  <div className="flex flex-wrap lg:justify-end gap-x-4 gap-y-1 font-mono text-xs text-muted">
                    {ride.distanceKm && (
                      <span className="inline-flex items-center gap-1 text-text font-bold tabular-nums">
                        <MapPin className="w-3.5 h-3.5 text-accent" />
                        {ride.distanceKm.toLocaleString()} km
                      </span>
                    )}
                    {ride.durationDays && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-accent-2" />
                        {ride.durationDays}d
                      </span>
                    )}
                    {ride.bike && (
                      <span className="inline-flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5 text-muted" />
                        Meteor 350
                      </span>
                    )}
                  </div>

                  <div className="w-full max-w-[200px] h-[2px] bg-border overflow-hidden">
                    <div
                      className="h-full bg-accent transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
                    <span>{hasJournal ? "Read Journal" : "Open Route"}</span>
                    <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── 04. FIELD DISPATCHES BANNER ── */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="border border-border bg-surface/65 p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent">
              04 / {ridesData.cta.label}
            </span>
            <h2 className="font-display text-4xl sm:text-6xl uppercase font-bold tracking-[0.02em] text-text leading-[0.94]">
              Helmet-Cam Footage &amp; Live Logs
            </h2>
            <p className="text-sm sm:text-base text-muted max-w-lg">
              Raw clips, mountain pass weather checks, and highway reels dispatched straight from the road.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            {socials.instagram && (
              <a
                href={socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="ride-btn-hud inline-flex items-center gap-2 border border-border bg-bg px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-text hover:border-accent hover:text-accent rides-chamfer-sm"
              >
                <InstagramIcon className="w-4 h-4" />
                <span>Instagram</span>
              </a>
            )}
            {socials.x && (
              <a
                href={socials.x}
                target="_blank"
                rel="noreferrer"
                className="ride-btn-hud inline-flex items-center gap-2 border border-border bg-bg px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-text hover:border-accent-2 hover:text-accent-2 rides-chamfer-sm"
              >
                <TwitterIcon className="w-4 h-4" />
                <span>X / Twitter</span>
              </a>
            )}
            {socials.youtube && (
              <a
                href={socials.youtube}
                target="_blank"
                rel="noreferrer"
                className="ride-btn-hud inline-flex items-center gap-2 bg-accent text-accent-contrast px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.16em] rides-chamfer-sm"
              >
                <YoutubeIcon className="w-4 h-4" />
                <span>YouTube</span>
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
