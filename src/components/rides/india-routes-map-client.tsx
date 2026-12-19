"use client";

import dynamic from "next/dynamic";

import type { RouteDisplayItem } from "@/components/rides/india-routes-map";

const IndiaRoutesMap = dynamic(() => import("@/components/rides/india-routes-map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[450px] sm:h-[550px] rounded-2xl border border-border bg-surface-2 animate-pulse flex items-center justify-center text-xs font-mono text-muted">
      Loading interactive route map...
    </div>
  ),
});

export function IndiaRoutesMapClient({
  className = "",
  routes = [],
}: {
  className?: string;
  routes?: RouteDisplayItem[];
}) {
  return (
    <div
      role="region"
      aria-label={`Interactive route map of ${routes.length} solo motorcycle routes across India`}
    >
      <IndiaRoutesMap className={className} routes={routes} />
      {routes.length > 0 && (
        <ul className="sr-only">
          {routes.map((r) => (
            <li key={r.slug}>
              {r.title}
              {r.distanceKm ? ` — ${r.distanceKm.toLocaleString()} km` : ""}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

