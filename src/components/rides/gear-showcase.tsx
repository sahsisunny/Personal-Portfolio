"use client";

import * as React from "react";
import Image from "next/image";
import {
  ShieldCheck,
  HardHat,
  Luggage,
  Footprints,
  Cpu,
  AlertTriangle,
  Sparkles,
  Search,
  X,
  ArrowUpRight,
} from "lucide-react";
import type { GearItem } from "@/lib/schema";
import { playHudTick } from "@/components/rides/ride-audio";
import { cn } from "@/lib/utils";

interface GearShowcaseProps {
  initialItems: GearItem[];
}

const CATEGORIES = [
  { id: "all", label: "All", icon: Sparkles },
  { id: "armour", label: "Armour", icon: ShieldCheck },
  { id: "helmets", label: "Helmets", icon: HardHat },
  { id: "luggage", label: "Luggage", icon: Luggage },
  { id: "footwear", label: "Boots & Gloves", icon: Footprints },
  { id: "tech", label: "Tech", icon: Cpu },
  { id: "emergency", label: "Rescue", icon: AlertTriangle },
];

export function GearShowcase({ initialItems }: GearShowcaseProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");
  const [inspected, setInspected] = React.useState<GearItem | null>(null);

  const countFor = React.useCallback(
    (catId: string) => {
      if (catId === "all") return initialItems.length;
      if (catId === "footwear") {
        return initialItems.filter(
          (i) => i.category === "footwear" || i.id.includes("gloves")
        ).length;
      }
      return initialItems.filter((i) => i.category === catId).length;
    },
    [initialItems]
  );

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialItems.filter((item) => {
      const catMatch =
        selectedCategory === "all"
          ? true
          : selectedCategory === "footwear"
            ? item.category === "footwear" || item.id.includes("gloves")
            : item.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.spec.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [initialItems, selectedCategory, query]);

  React.useEffect(() => {
    if (!inspected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspected(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [inspected]);

  return (
    <div className="space-y-8">
      {/* Razor-underline category rail + search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-border">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-0">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  playHudTick(true);
                }}
                className={cn(
                  "group relative flex items-center gap-1.5 pb-3 font-mono text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors cursor-pointer",
                  active ? "text-accent font-bold" : "text-muted hover:text-text"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
                <span className="text-[10px] opacity-60 tabular-nums">
                  {String(countFor(cat.id)).padStart(2, "0")}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[2px] bg-accent transition-transform duration-300 origin-left",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50"
                  )}
                />
              </button>
            );
          })}
        </div>

        {/* Minimal search field */}
        <label className="relative flex items-center mb-2 lg:mb-2 w-full lg:w-64">
          <Search className="pointer-events-none w-3.5 h-3.5 text-muted absolute left-3" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter brand or spec..."
            aria-label="Filter gear loadout"
            className="w-full border border-border bg-surface/70 pl-9 pr-8 py-2 font-mono text-xs text-text placeholder:text-muted/60 focus:border-accent focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="absolute right-2.5 text-muted hover:text-accent cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </label>
      </div>

      {/* Results count strip */}
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
        <span>
          Showing <strong className="text-text">{filteredItems.length}</strong> of{" "}
          {initialItems.length} items
        </span>
        <span className="text-accent-2">Select any item to inspect field notes</span>
      </div>

      {/* Editorial Ledger Grid */}
      {filteredItems.length === 0 ? (
        <div className="border-y border-border py-16 text-center space-y-2">
          <p className="font-display text-3xl uppercase font-bold text-text">
            No matching loadout items
          </p>
          <p className="text-sm text-muted">
            Clear your search or switch back to All categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-border">
          {filteredItems.map((gear, idx) => (
            <button
              key={gear.id}
              type="button"
              onClick={() => {
                playHudTick(true);
                setInspected(gear);
              }}
              className="ride-scroll-reveal group flex flex-col justify-between text-left border-r border-b border-border bg-surface/60 hover:bg-surface-2/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              {/* Top studio cutout frame — seamless studio blend in light mode */}
              <div className="relative aspect-[16/10] w-full bg-[#F1F3F6] dark:bg-white overflow-hidden border-b border-border flex items-center justify-center p-6">
                <Image
                  src={gear.image}
                  alt={gear.name}
                  title={`${gear.brand} ${gear.name}`}
                  width={600}
                  height={400}
                  className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal transition-transform duration-500 ease-out group-hover:scale-106"
                />
                <span className="absolute top-3 left-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] bg-surface/95 dark:bg-[#05080B] text-accent border border-border dark:border-transparent px-2.5 py-1 shadow-xs">
                  {String(idx + 1).padStart(2, "0")} · {gear.brand}
                </span>
                <span className="absolute top-3 right-3 font-mono text-[9px] uppercase tracking-[0.18em] bg-surface/90 dark:bg-[#05080B]/85 text-text dark:text-white border border-border dark:border-transparent px-2.5 py-1">
                  {gear.categoryLabel}
                </span>
              </div>

              {/* Crisp editorial metadata block */}
              <div className="p-6 flex flex-col flex-1 justify-between gap-4 w-full">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-2xl sm:text-3xl uppercase tracking-[0.02em] font-bold text-text group-hover:text-accent transition-colors leading-tight">
                      {gear.name}
                    </h3>
                    <ArrowUpRight className="w-5 h-5 flex-shrink-0 text-muted group-hover:text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 mt-1" />
                  </div>
                  <p className="font-mono text-[11px] text-accent-2 uppercase tracking-wider">
                    {gear.spec}
                  </p>
                  <p className="text-sm text-muted leading-relaxed line-clamp-2">
                    {gear.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-border/70 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="inline-flex items-center gap-1.5 text-success font-bold">
                    <span className="h-1.5 w-1.5 rounded-full bg-success" />
                    {gear.rating || "Field Verified"}
                  </span>
                  <span className="text-muted group-hover:text-text transition-colors">
                    Inspect Spec →
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Slide-over / Centered Quick-Inspect Dossier Modal */}
      {inspected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={inspected.name}
          onClick={() => setInspected(null)}
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/50 dark:bg-[#05080B]/85 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-lg border-l border-border bg-bg overflow-y-auto flex flex-col justify-between shadow-2xl"
          >
            <div>
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-bg/95 backdrop-blur-md px-6 py-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
                  Loadout Dossier · {inspected.brand}
                </span>
                <button
                  type="button"
                  onClick={() => setInspected(null)}
                  aria-label="Close detail view"
                  className="p-1.5 border border-border text-text hover:border-accent hover:text-accent transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="aspect-[16/10] w-full bg-[#F1F3F6] dark:bg-white p-8 flex items-center justify-center border-b border-border">
                <Image
                  src={inspected.image}
                  alt={inspected.name}
                  width={700}
                  height={440}
                  className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent-2">
                    {inspected.categoryLabel}
                  </p>
                  <h3 className="font-display text-4xl font-bold uppercase tracking-[0.02em] text-text leading-none">
                    {inspected.name}
                  </h3>
                </div>

                <div className="border-y border-border py-4 space-y-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                    Specification
                  </span>
                  <p className="font-mono text-sm text-text font-semibold">
                    {inspected.spec}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-muted leading-relaxed">
                  {inspected.description}
                </p>

                {inspected.fieldNotes && (
                  <blockquote className="border-l-2 border-accent pl-4 py-1 space-y-1">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent font-bold">
                      11,700 KM Field Verdict
                    </span>
                    <p className="text-sm font-serif italic text-text leading-relaxed">
                      &ldquo;{inspected.fieldNotes}&rdquo;
                    </p>
                  </blockquote>
                )}
              </div>
            </div>

            <div className="border-t border-border p-6 flex items-center justify-between font-mono text-xs">
              <span className="text-success font-bold uppercase tracking-wider">
                {inspected.rating || "Expedition Tested"}
              </span>
              <button
                type="button"
                onClick={() => setInspected(null)}
                className="ride-btn-hud border border-border bg-surface px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-text hover:border-accent hover:text-accent cursor-pointer rides-chamfer-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
