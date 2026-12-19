import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Clock,
  Bike,
  ShieldCheck,
  ListChecks,
  Check,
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
  const routeOnlyCount = ridesData.rides.length - fullJournalCount;

  // Filter out any stat that is null per Section 9.1 rules
  const statsList = [
    ridesData.stats.totalDistanceKm
      ? {
          label: "Total Distance",
          value: `${ridesData.stats.totalDistanceKm.toLocaleString()} km`,
        }
      : null,
    ridesData.stats.totalRides
      ? { label: "Logged Ride Legs", value: `${ridesData.stats.totalRides}` }
      : null,
    ridesData.stats.statesCrossed
      ? { label: "States Crossed", value: `${ridesData.stats.statesCrossed}` }
      : null,
    ridesData.stats.highestPointMeters
      ? {
          label: "Highest Altitude",
          value: `${ridesData.stats.highestPointMeters.toLocaleString()} m`,
        }
      : null,
    ridesData.stats.totalRideDays
      ? { label: "Days on Road", value: `${ridesData.stats.totalRideDays}` }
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
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: BASE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Rides",
        item: `${BASE_URL}/rides`,
      },
    ],
  };

  return (
    <div className="space-y-20 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ridesCollectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      {/* Cinematic Hero */}
      <section className="relative overflow-hidden py-20 sm:py-28 border-b border-border bg-gradient-to-b from-surface via-surface-2/40 to-bg">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-topo-pattern opacity-30 -z-10"
        />

        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
          <h1 className="font-display text-4xl sm:text-6xl lg:text-8xl tracking-wider uppercase font-bold text-text">
            {ridesData.page.title}
          </h1>

          <p className="text-xl sm:text-2xl font-serif italic text-muted max-w-2xl">
            &ldquo;{ridesData.page.tagline}&rdquo;
          </p>

          <p className="text-base sm:text-lg text-muted max-w-2xl leading-relaxed">
            {ridesData.page.intro}
          </p>

          {/* Quick Subpage Navigation Cards / Pills */}
          <div className="pt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
            <a
              href="#expeditions"
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-xs font-mono uppercase font-bold text-accent-contrast shadow-md hover:opacity-95 transition-all"
            >
              <span>Completed Expeditions</span>
            </a>
            <Link
              href="/rides/bike"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-xs font-mono uppercase font-bold text-text hover:border-accent hover:text-accent transition-all"
            >
              <Bike className="w-4 h-4 text-accent" />
              <span>The Meteor 350</span>
            </Link>
            <Link
              href="/rides/gear"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-xs font-mono uppercase font-bold text-text hover:border-accent hover:text-accent transition-all"
            >
              <ShieldCheck className="w-4 h-4 text-accent" />
              <span>Gear & Loadout</span>
            </Link>
            <Link
              href="/rides/checklist"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-3 text-xs font-mono uppercase font-bold text-text hover:border-accent hover:text-accent transition-all"
            >
              <ListChecks className="w-4 h-4 text-accent" />
              <span>Ride Checklist</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      {statsList.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 p-6 rounded-2xl border border-border bg-surface shadow-xs">
            {statsList.map((st, idx) => (
              <div key={idx} className="text-center p-3">
                <div className="font-display text-3xl sm:text-4xl text-accent font-bold tracking-wide">
                  {st.value}
                </div>
                <div className="text-xs font-mono text-muted uppercase mt-1">
                  {st.label}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Explore Portals Grid: The Bike, The Gear, The Horizon */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div>
          <span className="text-xs font-mono text-accent uppercase tracking-widest font-semibold block mb-1">
            Expedition Dimensions
          </span>
          <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-wide text-text font-bold">
            The Rig, Loadout & Horizon
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: The Bike */}
          <Link
            href="/rides/bike"
            className="group flex flex-col justify-between rounded-2xl border-2 border-border bg-surface overflow-hidden shadow-xs hover:border-accent hover:shadow-xl transition-all duration-300"
          >
            <div>
              <div className="relative aspect-16/10 w-full bg-slate-950 flex items-center justify-center overflow-hidden border-b border-border">
                <Image
                  src={bike.image}
                  alt={bike.name}
                  title={bike.name}
                  width={600}
                  height={375}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 rounded-full bg-surface/90 border border-accent/40 px-2.5 py-0.5 text-[10px] font-mono font-bold text-accent">
                  349CC SOHC J-SERIES
                </div>
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono text-accent font-bold">
                  <Bike className="w-3.5 h-3.5" />
                  <span>THE MACHINE</span>
                </div>
                <h3 className="font-display text-2xl uppercase tracking-wide text-text group-hover:text-accent transition-colors font-bold">
                  Royal Enfield Meteor 350
                </h3>
                <p className="text-xs text-muted leading-relaxed line-clamp-3">
                  {bike.description}
                </p>
              </div>
            </div>
            <div className="p-5 pt-0 flex items-center gap-2 text-xs font-mono font-bold text-accent uppercase tracking-wider group-hover:underline">
              <span>Inspect Bike Specs & Mods</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 2: Gear & Loadout */}
          <Link
            href="/rides/gear"
            className="group flex flex-col justify-between rounded-2xl border-2 border-border bg-surface overflow-hidden shadow-xs hover:border-accent hover:shadow-xl transition-all duration-300"
          >
            <div>
              <div className="relative aspect-16/10 w-full bg-white flex items-center justify-center p-4 overflow-hidden border-b border-border">
                <Image
                  src="/images/gear/rynox-air-gt-4-jacket.webp"
                  alt="Touring Gear"
                  title="Touring Gear and Loadout"
                  width={600}
                  height={375}
                  className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 left-3 rounded-full bg-slate-950/85 border border-white/20 px-2.5 py-0.5 text-[10px] font-mono font-bold text-accent shadow-sm">
                  CE LEVEL 2 • {ridesData.gearItems.length} ARSENAL ITEMS
                </div>
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono text-accent font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>ARMOUR & LUGGAGE</span>
                </div>
                <h3 className="font-display text-2xl uppercase tracking-wide text-text group-hover:text-accent transition-colors font-bold">
                  Touring Gear & Loadout
                </h3>
                <p className="text-xs text-muted leading-relaxed line-clamp-3">
                  CE Level 2 armour, ECE helmets, 70L waterproof saddlebags, and survival tools tested across 11,700 km.
                </p>
              </div>
            </div>
            <div className="p-5 pt-0 flex items-center gap-2 text-xs font-mono font-bold text-accent uppercase tracking-wider group-hover:underline">
              <span>View Gear Loadout</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Card 3: Ride Checklist */}
          <Link
            href="/rides/checklist"
            className="group sm:col-span-2 lg:col-span-1 flex flex-col justify-between rounded-2xl border-2 border-border bg-surface overflow-hidden shadow-xs hover:border-accent hover:shadow-xl transition-all duration-300"
          >
            <div>
              <div className="w-full bg-surface-2 p-4 flex flex-col justify-between gap-2.5 border-b border-border sm:aspect-16/10">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-muted font-semibold">
                    Route Logbook
                  </span>
                  <span className="rounded-full bg-surface border border-accent/40 px-2.5 py-0.5 text-[10px] font-mono font-bold text-accent">
                    {checklistDoneCount}/{checklist.length} RIDDEN
                  </span>
                </div>

                <div className="space-y-1.5">
                  {checklist.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-surface/90 px-2.5 py-1.5 text-[11px] font-mono"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={
                            item.completed
                              ? "flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border border-success/50 bg-success/15 text-success"
                              : "flex h-4 w-4 flex-shrink-0 rounded border border-border bg-surface-2"
                          }
                        >
                          {item.completed && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                        </span>
                        <span className="truncate font-semibold text-text">
                          {item.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-muted flex-shrink-0">
                        {item.region}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-mono text-accent font-bold">
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>BUCKET LIST</span>
                </div>
                <h3 className="font-display text-2xl uppercase tracking-wide text-text group-hover:text-accent transition-colors font-bold">
                  Ride Checklist
                </h3>
                <p className="text-xs text-muted leading-relaxed line-clamp-3">
                  Circuits logged on the Meteor 350 and routes still on the list — Spiti, Nepal, Seven Sisters, Gujarat, Mumbai &amp; Goa.
                </p>
              </div>
            </div>
            <div className="p-5 pt-0 flex items-center gap-2 text-xs font-mono font-bold text-accent uppercase tracking-wider group-hover:underline">
              <span>View Ride Checklist</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </section>

      {/* Interactive India Map */}
      <section id="map" className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div>
            <span className="text-xs font-mono text-accent uppercase tracking-widest font-semibold block mb-1">
              Expedition Routes
            </span>
            <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-wide text-text font-bold">
              Fanning Out From Patna
            </h2>
            <p className="text-sm text-muted max-w-xl mt-1">
              Routes stretching North into the Ladakh mountain passes (Khardung La, 17,590 ft) and South all the way across 9 states to Rameshwaram at the Indian Ocean edge.
            </p>
          </div>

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
        </section>

      {/* Ride Cards (Completed Expeditions) */}
      <section
        id="expeditions"
        className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <div>
          <span className="text-xs font-mono text-accent uppercase tracking-widest font-semibold block mb-1">
            Solo Journeys
          </span>
          <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-wide text-text font-bold">
            Completed Expeditions
          </h2>
          <p className="text-sm text-muted max-w-xl mt-1">
            GPS route maps, waypoints, and field notes across {ridesData.rides.length} solo rides — {fullJournalCount} full {fullJournalCount === 1 ? "journal" : "journals"} published, {routeOnlyCount} route {routeOnlyCount === 1 ? "log" : "logs"} pending full write-up.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {ridesData.rides.map((ride) => {
            const hasJournal = Boolean(journalStatusBySlug.get(ride.slug));
            return (
            <div
              key={ride.id}
              className="group flex flex-col justify-between rounded-2xl border-2 border-border bg-surface overflow-hidden shadow-xs hover:border-accent hover:shadow-2xl transition-all duration-300"
            >
              <div>
                {/* Visual Cover Banner with Topographic Landscape SVG Illustration */}
                <div className="relative aspect-16/10 w-full bg-slate-950 border-b border-border overflow-hidden">
                  <Image
                    src={ride.coverImage}
                    alt={ride.title}
                    title={ride.title}
                    width={800}
                    height={500}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                  />

                  <div className="absolute top-3 right-3">
                    {hasJournal ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/85 border border-emerald-400/50 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300 shadow-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                        Full journal
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950/85 border border-white/25 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-white/80 shadow-sm">
                        Route log · Story pending
                      </span>
                    )}
                  </div>

                  {/* Route overlay at bottom */}
                  <div className="absolute bottom-3 left-3 right-3 bg-surface/85 backdrop-blur-xs border border-border/80 px-3 py-1.5 rounded-lg flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-text uppercase">
                      {ride.origin} ➔ {ride.destination}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="p-6 space-y-3">
                  <h3 className="font-display text-2xl uppercase tracking-wide text-text group-hover:text-accent transition-colors font-bold">
                    <Link href={`/rides/${ride.slug}`}>{ride.title}</Link>
                  </h3>

                  <p className="text-sm text-muted leading-relaxed">
                    {ride.summary}
                  </p>

                  <div className="pt-3 flex flex-wrap gap-4 text-xs font-mono text-muted">
                    {ride.distanceKm && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-accent" />
                        <span>{ride.distanceKm.toLocaleString()} km</span>
                      </div>
                    )}
                    {ride.durationDays && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-accent" />
                        <span>
                          {ride.durationDays} {ride.durationDays === 1 ? "day" : "days"}
                        </span>
                      </div>
                    )}
                    {ride.bike && (
                      <div className="flex items-center gap-1">
                        <Bike className="w-3.5 h-3.5 text-accent" />
                        <span>{ride.bike}</span>
                      </div>
                    )}
                  </div>

                  {/* Highlights Pill list */}
                  {ride.highlights.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-border/60 space-y-1.5 text-xs text-muted">
                      {ride.highlights.slice(0, 2).map((h, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <span className="text-accent font-mono font-bold">▸</span>
                          <span className="line-clamp-1">{h}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action */}
              <div className="p-6 pt-0 border-t border-border/40 mt-4 flex items-center justify-between">
                <Link
                  href={`/rides/${ride.slug}`}
                  className="inline-flex items-center gap-2 text-xs font-bold font-mono text-accent uppercase tracking-wider hover:underline"
                >
                  <span>{hasJournal ? "Read journal" : "View route map"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            );
          })}
        </div>
      </section>

      {/* Follow along (Instagram & YouTube CTA) */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-6 pt-8">
        <div className="space-y-2">
          <span className="text-xs font-mono text-accent uppercase tracking-widest font-semibold block">
            {ridesData.cta.label}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-wide text-text font-bold">
            Field Footage & Dispatches
          </h2>
          <p className="text-sm text-muted max-w-lg mx-auto">
            Helmet-cam footage, route reels, and raw moments from the mountain passes and coastal highways.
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
              <span>X (Twitter) Dispatches</span>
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
              <span>YouTube Channel</span>
            </a>
          )}
        </div>
      </section>
    </div>
  );
}