"use client";

import * as React from "react";
import Link from "next/link";
import { MapPin, ArrowUpRight, Route, RotateCcw } from "lucide-react";
import type { RideChecklistItem } from "@/lib/schema";
import { useConsent } from "@/components/consent/consent-provider";
import { PREF_KEYS, getPreference, setPreference } from "@/lib/consent";
import { playHudTick } from "@/components/rides/ride-audio";
import { cn } from "@/lib/utils";

interface RideChecklistViewProps {
  items: RideChecklistItem[];
}

type StatusFilter = "all" | "pending" | "completed";

const DIAL_RADIUS = 52;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;

export function RideChecklistView({ items }: RideChecklistViewProps) {
  const { hydrated, consent } = useConsent();
  const [override, setOverride] = React.useState<{
    status: StatusFilter;
    region: string;
  } | null>(null);
  const [localToggles, setLocalToggles] = React.useState<Record<string, boolean>>({});
  const [recentBurstId, setRecentBurstId] = React.useState<string | null>(null);

  const regions = React.useMemo(
    () => ["All", ...Array.from(new Set(items.map((item) => item.region)))],
    [items]
  );

  const saved = React.useMemo(() => {
    if (!hydrated || !consent?.preferences) return null;
    return getPreference<{ status: StatusFilter; region: string }>(
      PREF_KEYS.ridesChecklistFilter,
      { status: "all", region: "All" }
    );
  }, [hydrated, consent?.preferences]);

  const statusFilter: StatusFilter =
    override?.status ??
    (saved && (saved.status === "all" || saved.status === "pending" || saved.status === "completed")
      ? saved.status
      : "all");
  const regionFilter =
    override?.region ?? (saved && regions.includes(saved.region) ? saved.region : "All");

  const updateFilters = (nextStatus: StatusFilter, nextRegion: string) => {
    setOverride({ status: nextStatus, region: nextRegion });
    playHudTick(nextStatus === "completed");
    if (consent?.preferences) {
      setPreference(PREF_KEYS.ridesChecklistFilter, {
        status: nextStatus,
        region: nextRegion,
      });
    }
  };

  const isCompleted = React.useCallback(
    (item: RideChecklistItem) =>
      Object.prototype.hasOwnProperty.call(localToggles, item.id)
        ? localToggles[item.id]
        : item.completed,
    [localToggles]
  );

  const toggleItem = (item: RideChecklistItem) => {
    const next = !isCompleted(item);
    playHudTick(next);
    setLocalToggles((prev) => {
      const copy = { ...prev };
      if (next === item.completed) delete copy[item.id];
      else copy[item.id] = next;
      return copy;
    });
    if (next) {
      setRecentBurstId(item.id);
      window.setTimeout(() => {
        setRecentBurstId((curr) => (curr === item.id ? null : curr));
      }, 480);
    }
  };

  const hasLocalEdits = Object.keys(localToggles).length > 0;

  const completedCount = React.useMemo(
    () => items.filter((item) => isCompleted(item)).length,
    [items, isCompleted]
  );
  const pendingCount = items.length - completedCount;
  const completionPct =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;
  const dialOffset = DIAL_CIRCUMFERENCE * (1 - completionPct / 100);

  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      const done = isCompleted(item);
      if (statusFilter === "pending" && done) return false;
      if (statusFilter === "completed" && !done) return false;
      if (regionFilter !== "All" && item.region !== regionFilter) return false;
      return true;
    });
  }, [items, statusFilter, regionFilter, isCompleted]);

  return (
    <div className="space-y-12">
      {/* Mission Control Dial Strip */}
      <div className="grid grid-cols-1 md:grid-cols-12 border border-border bg-surface/60">
        {/* Radial SVG Completion Dial */}
        <div className="md:col-span-4 flex items-center gap-6 p-6 sm:p-8 border-b md:border-b-0 md:border-r border-border">
          <div className="relative h-28 w-28 flex-shrink-0">
            <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
              <circle
                cx="60"
                cy="60"
                r={DIAL_RADIUS}
                fill="none"
                stroke="var(--border)"
                strokeWidth="6"
              />
              <circle
                cx="60"
                cy="60"
                r={DIAL_RADIUS}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeDasharray={DIAL_CIRCUMFERENCE.toFixed(2)}
                strokeDashoffset={dialOffset.toFixed(2)}
                style={{ transition: "stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1)" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
              <span className="text-2xl font-bold tabular-nums text-text">
                {completionPct}%
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-muted">
                Logged
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
              Mission Progress
            </p>
            <p className="font-display text-3xl uppercase font-bold text-text leading-none">
              {completedCount} / {items.length}
            </p>
            <p className="text-xs text-muted">
              Click any checkbox to simulate checking off your next route.
            </p>
          </div>
        </div>

        {/* Stat cells */}
        <div className="md:col-span-8 grid grid-cols-3 divide-x divide-border">
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Completed
            </span>
            <span className="font-display text-4xl sm:text-6xl font-bold text-accent tabular-nums mt-2">
              {String(completedCount).padStart(2, "0")}
            </span>
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Remaining
            </span>
            <span className="font-display text-4xl sm:text-6xl font-bold text-accent-2 tabular-nums mt-2">
              {String(pendingCount).padStart(2, "0")}
            </span>
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              Regions
            </span>
            <span className="font-display text-4xl sm:text-6xl font-bold text-text tabular-nums mt-2">
              {String(regions.length - 1).padStart(2, "0")}
            </span>
          </div>
        </div>
      </div>

      {/* Command Filter Rail */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border">
          <div className="flex items-center gap-6">
            {(
              [
                { id: "all", label: "All", count: items.length },
                { id: "pending", label: "Queued", count: pendingCount },
                { id: "completed", label: "Ridden", count: completedCount },
              ] as const
            ).map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => updateFilters(tab.id, regionFilter)}
                  className={cn(
                    "relative pb-3 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors cursor-pointer",
                    active ? "text-accent font-bold" : "text-muted hover:text-text"
                  )}
                >
                  {tab.label}{" "}
                  <span className="opacity-60 tabular-nums">
                    {String(tab.count).padStart(2, "0")}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-0 bottom-0 h-[2px] bg-accent transition-transform duration-300 origin-left",
                      active ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </button>
              );
            })}
          </div>

          {hasLocalEdits && (
            <button
              type="button"
              onClick={() => {
                playHudTick(false);
                setLocalToggles({});
              }}
              className="ride-btn-hud mb-2 inline-flex items-center gap-1.5 border border-accent/50 bg-accent/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-accent hover:bg-accent hover:text-accent-contrast cursor-pointer rides-chamfer-sm"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Log</span>
            </button>
          )}
        </div>

        {/* Region index pills */}
        <div className="flex flex-wrap items-center gap-2">
          {regions.map((region) => {
            const active = regionFilter === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => updateFilters(statusFilter, region)}
                className={cn(
                  "ride-btn-hud px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] border transition-colors cursor-pointer",
                  active
                    ? "border-accent-2 bg-accent-2/15 text-accent-2 font-bold"
                    : "border-border bg-transparent text-muted hover:text-text hover:border-text/40"
                )}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {/* Architectural Ledger Rows */}
      {filteredItems.length === 0 ? (
        <div className="border-y border-border py-16 text-center space-y-2">
          <p className="font-display text-3xl uppercase text-text font-bold">
            No routes match this filter
          </p>
          <p className="text-sm text-muted">
            Switch back to All regions or status tabs.
          </p>
        </div>
      ) : (
        <div className="border-y border-border divide-y divide-border">
          {filteredItems.map((item, idx) => {
            const checked = isCompleted(item);
            const burst = recentBurstId === item.id;
            return (
              <div
                key={item.id}
                className={cn(
                  "ride-scroll-reveal group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start md:items-center py-6 px-2 sm:px-4 transition-colors",
                  checked ? "bg-surface/40" : "hover:bg-surface/60"
                )}
              >
                {/* Index + Chamfered Interactive Checkbox */}
                <div className="md:col-span-1 flex items-center gap-4">
                  <span className="font-mono text-[11px] text-muted/70 tabular-nums w-5">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    aria-label={`${checked ? "Uncheck" : "Check off"} ${item.title}`}
                    onClick={() => toggleItem(item)}
                    className={cn(
                      "relative flex h-8 w-8 flex-shrink-0 items-center justify-center border-2 transition-all duration-200 cursor-pointer rides-chamfer-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      checked
                        ? "ride-check-box-pop border-success bg-success/20 text-success"
                        : "border-border bg-bg text-transparent hover:border-accent"
                    )}
                  >
                    {burst && (
                      <span
                        aria-hidden="true"
                        className="ride-check-burst-ring pointer-events-none absolute -inset-1 border-2 border-success rides-chamfer-sm"
                      />
                    )}
                    <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5">
                      {checked && (
                        <path
                          d="M5 12.5L9.8 17.2L19 7.5"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          pathLength={1}
                          className="ride-check-stroke"
                        />
                      )}
                    </svg>
                  </button>
                </div>

                {/* Title + Route summary */}
                <div className="md:col-span-7 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3
                      className={cn(
                        "font-display text-2xl sm:text-3xl uppercase tracking-[0.02em] font-bold leading-none",
                        checked ? "text-text" : "text-text"
                      )}
                    >
                      {item.title}
                    </h3>
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-accent-2">
                      {item.region}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-muted">
                    <span className="inline-flex items-center gap-1.5 text-text/85">
                      <MapPin className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                      {item.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Route className="w-3.5 h-3.5 text-accent-2 flex-shrink-0" />
                      {item.routeSummary}
                    </span>
                  </div>

                  {item.notes && (
                    <p className="text-sm text-muted leading-relaxed max-w-2xl pt-0.5">
                      {item.notes}
                    </p>
                  )}
                </div>

                {/* Right telemetry & action */}
                <div className="md:col-span-4 flex items-center md:justify-end gap-4">
                  {checked ? (
                    <div className="flex items-center gap-4">
                      <div className="md:text-right font-mono">
                        <div className="text-xs font-bold text-success uppercase tracking-wider">
                          {item.completed
                            ? `Ridden${item.completedYear ? ` · ${item.completedYear}` : ""}`
                            : "Preview"}
                        </div>
                        {item.distanceKm && (
                          <div className="text-[11px] text-muted tabular-nums">
                            {item.distanceKm.toLocaleString()} km
                          </div>
                        )}
                      </div>
                      {item.rideSlug && (
                        <Link
                          href={`/rides/${item.rideSlug}`}
                          className="ride-btn-hud inline-flex items-center gap-1.5 bg-accent text-accent-contrast px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.16em] rides-chamfer-sm whitespace-nowrap"
                        >
                          <span>Log</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  ) : (
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] border border-border px-3 py-1.5 text-muted">
                      {item.statusLabel || "Planned"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
