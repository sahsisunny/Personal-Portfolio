"use client";

import * as React from "react";
import Link from "next/link";
import {
  Check,
  MapPin,
  ArrowRight,
  Route,
  Compass,
} from "lucide-react";
import type { RideChecklistItem } from "@/lib/schema";
import { useConsent } from "@/components/consent/consent-provider";
import { PREF_KEYS, getPreference, setPreference } from "@/lib/consent";
import { cn } from "@/lib/utils";

interface RideChecklistViewProps {
  items: RideChecklistItem[];
}

type StatusFilter = "all" | "pending" | "completed";

export function RideChecklistView({ items }: RideChecklistViewProps) {
  const { hydrated, consent } = useConsent();
  const [override, setOverride] = React.useState<{
    status: StatusFilter;
    region: string;
  } | null>(null);

  const regions = React.useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.region)));
    return ["All", ...unique];
  }, [items]);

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
    override?.region ??
    (saved && regions.includes(saved.region) ? saved.region : "All");

  const updateFilters = (nextStatus: StatusFilter, nextRegion: string) => {
    setOverride({ status: nextStatus, region: nextRegion });
    if (consent?.preferences) {
      setPreference(PREF_KEYS.ridesChecklistFilter, {
        status: nextStatus,
        region: nextRegion,
      });
    }
  };

  const completedCount = React.useMemo(
    () => items.filter((item) => item.completed).length,
    [items]
  );
  const pendingCount = items.length - completedCount;
  const completionPct =
    items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const filteredItems = React.useMemo(() => {
    return items.filter((item) => {
      if (statusFilter === "pending" && item.completed) return false;
      if (statusFilter === "completed" && !item.completed) return false;
      if (regionFilter !== "All" && item.region !== regionFilter) return false;
      return true;
    });
  }, [items, statusFilter, regionFilter]);

  const pendingItems = filteredItems.filter((item) => !item.completed);
  const completedItems = filteredItems.filter((item) => item.completed);

  return (
    <div className="space-y-10">
      {/* Real Progress Summary Strip */}
      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="grid grid-cols-3 gap-3 sm:flex sm:items-center sm:gap-8">
            <div>
              <div className="font-display text-2xl sm:text-4xl font-bold text-accent">
                {completedCount}
              </div>
              <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-muted">
                Checked Off
              </div>
            </div>
            <div className="hidden sm:block h-8 w-px bg-border" />
            <div>
              <div className="font-display text-2xl sm:text-4xl font-bold text-text">
                {pendingCount}
              </div>
              <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-muted">
                On the List
              </div>
            </div>
            <div className="hidden sm:block h-8 w-px bg-border" />
            <div>
              <div className="font-display text-2xl sm:text-4xl font-bold text-muted">
                {items.length}
              </div>
              <div className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-muted">
                Total Circuits
              </div>
            </div>
          </div>

          <div className="font-mono text-xs text-muted sm:text-right">
            <span className="text-text font-bold">{completedCount}</span> of{" "}
            <span className="text-text font-bold">{items.length}</span> ridden ({completionPct}%)
          </div>
        </div>

        <div
          className="h-2 w-full rounded-full bg-surface-2 overflow-hidden border border-border/60"
          role="progressbar"
          aria-valuenow={completionPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Ride checklist completion"
        >
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 border-b border-border/80 pb-5">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "all", label: `All (${items.length})` },
              { id: "pending", label: `To Ride (${pendingCount})` },
              { id: "completed", label: `Checked Off (${completedCount})` },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => updateFilters(tab.id, regionFilter)}
                className={cn(
                  "rounded-xl px-4 py-2 text-xs font-mono uppercase tracking-wider transition-all cursor-pointer",
                  active
                    ? "bg-accent text-accent-contrast font-bold shadow-xs"
                    : "border border-border bg-surface text-muted hover:text-text hover:border-accent/40"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-muted mr-1">
            <Compass className="w-3.5 h-3.5 text-accent" />
            <span>Region:</span>
          </span>
          {regions.map((region) => {
            const active = regionFilter === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => updateFilters(statusFilter, region)}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-mono transition-colors cursor-pointer",
                  active
                    ? "bg-accent/15 text-accent border border-accent/40 font-bold"
                    : "border border-border/80 bg-surface text-muted hover:text-text hover:border-border"
                )}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {/* Checklist Sections */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-2">
          <p className="font-display text-2xl uppercase text-text font-bold">
            No routes match this filter
          </p>
          <p className="text-sm text-muted">
            Try switching back to All Regions or All statuses.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {pendingItems.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-text font-bold">
                  Next on the List
                </h2>
                <span className="text-xs font-mono text-muted uppercase">
                  {pendingItems.length} {pendingItems.length === 1 ? "route" : "routes"}
                </span>
              </div>

              <div className="divide-y divide-border rounded-2xl border border-border bg-surface overflow-hidden shadow-xs">
                {pendingItems.map((item) => (
                  <ChecklistRow key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}

          {completedItems.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl sm:text-3xl uppercase tracking-wide text-text font-bold">
                  Checked Off
                </h2>
                <span className="text-xs font-mono text-accent uppercase font-semibold">
                  {completedItems.length} {completedItems.length === 1 ? "ride" : "rides"} completed
                </span>
              </div>

              <div className="divide-y divide-border rounded-2xl border border-border bg-surface overflow-hidden shadow-xs">
                {completedItems.map((item) => (
                  <ChecklistRow key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function ChecklistRow({ item }: { item: RideChecklistItem }) {
  return (
    <div
      className={cn(
        "p-5 sm:p-6 transition-colors flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5",
        item.completed ? "bg-surface/70" : "hover:bg-surface-2/40"
      )}
    >
      {/* Check Indicator */}
      <div className="flex items-center gap-3 sm:block pt-0.5">
        <div
          aria-label={item.completed ? "Completed" : "Not yet ridden"}
          className={cn(
            "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg border-2 transition-colors",
            item.completed
              ? "border-success/50 bg-success/15 text-success"
              : "border-border bg-surface-2/60 text-transparent"
          )}
        >
          {item.completed && <Check className="w-4 h-4 stroke-[2.5]" />}
        </div>

        {/* Mobile inline status badge */}
        <span className="sm:hidden text-[11px] font-mono uppercase tracking-wider text-muted">
          {item.region}
        </span>
      </div>

      {/* Main Route Details */}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="font-display text-xl sm:text-2xl uppercase tracking-wide font-bold text-text">
            {item.title}
          </h3>
          <span className="hidden sm:inline-flex items-center rounded-full border border-border bg-surface-2 px-2.5 py-0.5 text-[10px] font-mono uppercase tracking-wider text-muted">
            {item.region}
          </span>
          {item.completed && (
            <span className="inline-flex items-center rounded-full border border-success/35 bg-success/10 px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-success">
              Ridden{item.completedYear ? ` • ${item.completedYear}` : ""}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-mono text-muted">
          <span className="inline-flex items-start gap-1.5 text-text/90">
            <MapPin className="w-3.5 h-3.5 mt-0.5 text-accent flex-shrink-0" />
            <span>{item.location}</span>
          </span>
          <span className="inline-flex items-start gap-1.5">
            <Route className="w-3.5 h-3.5 mt-0.5 text-accent flex-shrink-0" />
            <span>{item.routeSummary}</span>
          </span>
        </div>

        {item.notes && (
          <p className="text-sm text-muted leading-relaxed">{item.notes}</p>
        )}
      </div>

      {/* Right Column: Ride Log Link or Planning Status */}
      <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 flex-shrink-0 border-t border-border/50 pt-3 sm:border-t-0 sm:pt-0 sm:min-w-[140px]">
        {item.completed ? (
          <>
            {item.distanceKm && (
              <span className="text-xs font-mono font-bold text-text">
                {item.distanceKm.toLocaleString()} km
              </span>
            )}
            {item.rideSlug && (
              <Link
                href={`/rides/${item.rideSlug}`}
                className="group inline-flex items-center gap-1.5 rounded-lg border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider text-accent hover:bg-accent hover:text-accent-contrast transition-colors"
              >
                <span>Ride Log</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
          </>
        ) : (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{item.statusLabel || "Planning"}</span>
          </div>
        )}
      </div>
    </div>
  );
}
