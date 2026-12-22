import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getRides, getRideBySlug } from "@/lib/data";
import { getRideStoryMdx, getRidePost, hasFullRideJournal } from "@/lib/mdx";
import { RideGallery } from "@/components/rides/ride-gallery";
import { DayByDayTimeline } from "@/components/rides/day-by-day-timeline";
import { YoutubeFacade } from "@/components/rides/youtube-facade";
import { RideDetailMapClient } from "@/components/rides/ride-detail-map-client";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const rides = getRides();
  return rides.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const ride = getRideBySlug(slug);

  if (!ride) {
    return { title: "Ride Not Found" };
  }

  const rideUrl = `https://sunnysahsi.com/rides/${ride.slug}`;

  return {
    title: `${ride.title} | On Two Wheels`,
    description: ride.summary,
    keywords: [
      ride.title,
      `${ride.origin} to ${ride.destination}`,
      ride.origin,
      ride.destination,
      "Solo Motorcycle Touring India",
      "Royal Enfield Meteor 350",
      "Sunny Sahsi",
    ],
    authors: [{ name: "Sunny Sahsi", url: "https://sunnysahsi.com" }],
    creator: "Sunny Sahsi",
    publisher: "Sunny Sahsi",
    alternates: {
      canonical: rideUrl,
    },
    openGraph: {
      type: "article",
      locale: "en_IN",
      url: rideUrl,
      siteName: "Sunny Sahsi · On Two Wheels",
      title: `${ride.title} | On Two Wheels`,
      description: ride.summary,
      images: [
        {
          url: "/og/rides.png",
          width: 1200,
          height: 630,
          type: "image/png",
          alt: `${ride.title} — On Two Wheels`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${ride.title} | On Two Wheels`,
      description: ride.summary,
      creator: "@sahsisunny",
      site: "@sahsisunny",
      images: ["/og/rides.png"],
    },
  };
}

export default async function RideDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const ride = getRideBySlug(slug);

  if (!ride) {
    notFound();
  }

  const allRides = getRides();
  const currentIndex = allRides.findIndex((r) => r.slug === slug);
  const prevRide = currentIndex > 0 ? allRides[currentIndex - 1] : null;
  const nextRide = currentIndex < allRides.length - 1 ? allRides[currentIndex + 1] : null;

  const ridePost = getRidePost(slug);
  const mdxStory = ridePost?.content || getRideStoryMdx(slug);
  const storyContent = mdxStory || ride.story;
  const hasJournal = hasFullRideJournal(storyContent);
  const coordinates = ridePost?.frontmatter.coordinates || [];
  const coverImage = (ridePost?.frontmatter.coverImage as string | undefined) || ride.coverImage;

  const BASE_URL = "https://sunnysahsi.com";
  const rideUrl = `${BASE_URL}/rides/${ride.slug}`;

  const tripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: ride.title,
    description: ride.summary,
    url: rideUrl,
    image: `${BASE_URL}/og/rides.png`,
    inLanguage: "en-IN",
    touristType: "Solo Motorcycle Touring",
    provider: { "@id": `${BASE_URL}/#person` },
    ...(ride.dayByDay && ride.dayByDay.length > 0
      ? {
          itinerary: {
            "@type": "ItemList",
            numberOfItems: ride.dayByDay.length,
            itemListElement: ride.dayByDay.map((d) => ({
              "@type": "ListItem",
              position: d.day,
              name: `Day ${d.day}: ${d.from} to ${d.to}`,
              description: d.note || `${d.from} to ${d.to}`,
            })),
          },
        }
      : {}),
    subTrip: (ride.dayByDay ?? []).map((d) => ({
      "@type": "TouristTrip",
      name: `Day ${d.day}: ${d.from} to ${d.to}`,
      description: d.note || `${d.from} to ${d.to}`,
    })),
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Rides", item: `${BASE_URL}/rides` },
      { "@type": "ListItem", position: 3, name: ride.title, item: rideUrl },
    ],
  };

  return (
    <article className="pb-24 ride-content prose-editorial">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tripJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      {/* Full-Bleed Chapter Hero */}
      <header className="relative min-h-[calc(100svh-6rem)] md:min-h-[calc(100svh-3.5rem)] flex flex-col justify-between overflow-hidden border-b border-border bg-[#05080B]">
        <Image
          src={coverImage}
          alt={`${ride.origin} to ${ride.destination} ride cover`}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, #05080B 0%, rgba(5,8,11,0.7) 45%, rgba(5,8,11,0.5) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-8 flex items-center justify-between">
          <Link
            href="/rides"
            className="ride-btn-hud inline-flex items-center gap-2 border border-white/25 bg-[#05080B]/60 backdrop-blur-md px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white hover:border-[#F5B700] hover:text-[#F5B700]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Index</span>
          </Link>
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/65">
            Expedition {String(currentIndex + 1).padStart(2, "0")} / {String(allRides.length).padStart(2, "0")}
          </span>
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-8 pt-20 pb-10 space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#6CE5E8]">
            {ride.origin} ➔ {ride.destination}
          </p>
          <h1 className="font-display text-5xl sm:text-7xl lg:text-[6.5rem] font-bold uppercase tracking-[0.02em] leading-[0.9] text-white">
            {ride.title}
          </h1>
          <p className="text-base sm:text-xl text-white/80 font-serif italic max-w-2xl">
            {ride.summary}
          </p>
        </div>

        {/* Bottom-pinned chapter telemetry strip */}
        <div className="relative z-10 border-t border-white/15 bg-[#05080B]/85 backdrop-blur-md">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 divide-x divide-white/10 font-mono">
            <div className="py-4 px-4 first:pl-0">
              <div className="text-[9px] uppercase tracking-[0.22em] text-white/50">Distance</div>
              <div className="text-lg sm:text-xl font-bold text-[#F5B700] tabular-nums mt-0.5">
                {ride.distanceKm ? `${ride.distanceKm.toLocaleString()} km` : "—"}
              </div>
            </div>
            <div className="py-4 px-4">
              <div className="text-[9px] uppercase tracking-[0.22em] text-white/50">Duration</div>
              <div className="text-lg sm:text-xl font-bold text-white tabular-nums mt-0.5">
                {ride.durationDays ? `${ride.durationDays} ${ride.durationDays === 1 ? "Day" : "Days"}` : "—"}
              </div>
            </div>
            <div className="py-4 px-4">
              <div className="text-[9px] uppercase tracking-[0.22em] text-white/50">Machine</div>
              <div className="text-sm sm:text-base font-bold text-[#6CE5E8] mt-1 truncate">
                {ride.bike || "Royal Enfield Meteor 350"}
              </div>
            </div>
            <div className="py-4 px-4">
              <div className="text-[9px] uppercase tracking-[0.22em] text-white/50">GPS Points</div>
              <div className="text-lg sm:text-xl font-bold text-white tabular-nums mt-0.5">
                {coordinates.length}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-20 pt-16 sm:pt-24">
        {/* Route Telemetry Map */}
        <section className="space-y-6">
          <div className="section-header-depth flex items-end justify-between border-b border-border pb-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                01 / GPS Corridor
              </span>
              <h2 className="section-header-title font-display text-3xl sm:text-5xl uppercase font-bold text-text leading-none mt-1">
                Route Track
              </h2>
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted hidden sm:inline">
              Pan &amp; Zoom Freely
            </span>
          </div>
          <div className="border border-border bg-surface/50 p-1.5 sm:p-2">
            <RideDetailMapClient slug={slug} title={ride.title} coordinates={coordinates} />
          </div>
        </section>

        {/* Field Notes — Focused Editorial Reading Column */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4 space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent-2">
              02 / Dispatch
            </span>
            <h2 className="font-display text-3xl sm:text-5xl uppercase font-bold text-text leading-none">
              Field Notes
            </h2>
          </div>

          <div className="lg:col-span-8">
            {hasJournal && storyContent ? (
              <div className="border-l-2 border-accent pl-6 sm:pl-10 text-muted leading-relaxed space-y-4 text-base sm:text-lg">
                <div
                  dangerouslySetInnerHTML={{
                    __html: storyContent
                      .replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold text-text mt-8 mb-2">$1</h3>')
                      .replace(/^## (.*$)/gim, '<h2 class="text-2xl font-bold text-text mt-10 mb-3">$1</h2>')
                      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-text font-semibold">$1</strong>')
                      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
                      .replace(/\n\n/g, '<p class="mt-4"></p>'),
                  }}
                />
              </div>
            ) : (
              <div className="border-y border-dashed border-border py-8 space-y-2 text-muted text-sm">
                <p className="font-mono text-xs uppercase tracking-[0.2em] font-bold text-accent">
                  Field journal in progress
                </p>
                <p className="leading-relaxed max-w-2xl">
                  {ride.summary} The GPS route map and ride highlights are live — the full day-by-day write-up is still being compiled from trip logs.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Day-by-Day Spine Timeline */}
        {ride.dayByDay.length > 0 && (
          <section className="space-y-8">
            <div className="section-header-depth border-b border-border pb-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                03 / Stage Breakdown
              </span>
              <h2 className="section-header-title font-display text-3xl sm:text-5xl uppercase font-bold text-text leading-none mt-1">
                Day by Day
              </h2>
            </div>
            <DayByDayTimeline days={ride.dayByDay} />
          </section>
        )}

        {/* Gallery Bento */}
        {ride.gallery && ride.gallery.length > 0 && (
          <section className="space-y-6">
            <div className="section-header-depth border-b border-border pb-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent-2">
                04 / Archive
              </span>
              <h2 className="section-header-title font-display text-3xl sm:text-5xl uppercase font-bold text-text leading-none mt-1">
                Field Plates
              </h2>
            </div>
            <RideGallery items={ride.gallery} />
          </section>
        )}

        {/* Video Reels */}
        {ride.videos && ride.videos.length > 0 && (
          <section className="space-y-6">
            <div className="section-header-depth border-b border-border pb-4">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                05 / Motion
              </span>
              <h2 className="section-header-title font-display text-3xl sm:text-5xl uppercase font-bold text-text leading-none mt-1">
                Helmet Cam
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ride.videos.map((vid, idx) => (
                <YoutubeFacade key={idx} id={vid.id} title={vid.title} />
              ))}
            </div>
          </section>
        )}

        {/* Lessons & Gear Split */}
        {(ride.lessons.length > 0 || ride.gearUsed.length > 0) && (
          <section className="grid grid-cols-1 md:grid-cols-2 border-y border-l border-border">
            {ride.lessons.length > 0 && (
              <div className="border-r border-border p-8 space-y-4">
                <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-accent font-bold">
                  What I&apos;d Change
                </h3>
                <ul className="space-y-2.5 text-sm text-muted">
                  {ride.lessons.map((l, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-accent tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{l}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ride.gearUsed.length > 0 && (
              <div className="border-r border-border p-8 space-y-4">
                <h3 className="font-mono text-xs uppercase tracking-[0.22em] text-accent-2 font-bold">
                  Carried Loadout
                </h3>
                <ul className="space-y-2.5 text-sm text-muted">
                  {ride.gearUsed.map((g, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="font-mono text-xs text-accent-2 tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Full-Width Split Next / Previous Chapter Rail */}
        <nav
          aria-label="Adjacent expeditions"
          className="grid grid-cols-1 sm:grid-cols-2 border border-border divide-y sm:divide-y-0 sm:divide-x divide-border"
        >
          {prevRide ? (
            <Link
              href={`/rides/${prevRide.slug}`}
              className="group p-6 sm:p-10 hover:bg-surface/65 transition-colors flex flex-col justify-between gap-3"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted group-hover:text-accent">
                ← Previous Expedition
              </span>
              <span className="font-display text-3xl sm:text-4xl uppercase font-bold text-text group-hover:text-accent transition-colors leading-none">
                {prevRide.title}
              </span>
            </Link>
          ) : (
            <div className="p-6 sm:p-10 flex items-center text-xs font-mono uppercase tracking-[0.2em] text-muted/40">
              Start of Archive
            </div>
          )}

          {nextRide ? (
            <Link
              href={`/rides/${nextRide.slug}`}
              className="group p-6 sm:p-10 hover:bg-surface/65 transition-colors flex flex-col justify-between items-end text-right gap-3"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted group-hover:text-accent inline-flex items-center gap-1">
                <span>Next Expedition</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
              <span className="font-display text-3xl sm:text-4xl uppercase font-bold text-text group-hover:text-accent transition-colors leading-none">
                {nextRide.title}
              </span>
            </Link>
          ) : (
            <div className="p-6 sm:p-10 flex items-center justify-end text-xs font-mono uppercase tracking-[0.2em] text-muted/40">
              End of Archive
            </div>
          )}
        </nav>
      </div>
    </article>
  );
}
