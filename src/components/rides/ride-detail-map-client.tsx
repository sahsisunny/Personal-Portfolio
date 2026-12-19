"use client";

import dynamic from "next/dynamic";

const RideDetailMap = dynamic(() => import("@/components/rides/ride-detail-map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] sm:h-[480px] rounded-2xl border border-border bg-surface-2 animate-pulse flex items-center justify-center text-xs font-mono text-muted">
      Loading interactive expedition route map...
    </div>
  ),
});

export function RideDetailMapClient({
  slug,
  title,
  coordinates = [],
}: {
  slug: string;
  title: string;
  coordinates?: [number, number][];
}) {
  return (
    <div
      role="region"
      aria-label={`Interactive route map for ${title}`}
    >
      <RideDetailMap slug={slug} title={title} coordinates={coordinates} />
      <p className="sr-only">
        GPS route map for {title}
        {coordinates.length > 0 ? ` with ${coordinates.length} recorded track points.` : "."}
      </p>
    </div>
  );
}

