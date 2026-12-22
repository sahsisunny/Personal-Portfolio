"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface DayItem {
  day: number;
  from: string;
  to: string;
  km?: number;
  note?: string;
  photo?: string;
}

interface DayByDayTimelineProps {
  days: DayItem[];
}

export function DayByDayTimeline({ days }: DayByDayTimelineProps) {
  const [activeDay, setActiveDay] = React.useState<number>(days[0]?.day ?? 1);

  if (days.length === 0) return null;

  const maxKm = Math.max(1, ...days.map((d) => d.km ?? 0));

  return (
    <div className="relative pl-8 sm:pl-12 border-l border-border space-y-2">
      {days.map((d) => {
        const active = activeDay === d.day;
        const pct = d.km ? Math.max(8, Math.round((d.km / maxKm) * 100)) : 0;

        return (
          <button
            key={d.day}
            type="button"
            onMouseEnter={() => setActiveDay(d.day)}
            onClick={() => setActiveDay(d.day)}
            className={cn(
              "ride-scroll-reveal relative block w-full text-left py-5 px-4 sm:px-6 border-b border-border/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              active ? "bg-surface/85" : "hover:bg-surface/40"
            )}
          >
            {/* Spine node */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute -left-[calc(2rem+5px)] sm:-left-[calc(3rem+5px)] top-7 h-2.5 w-2.5 transition-all duration-300",
                active
                  ? "bg-accent scale-125 shadow-[0_0_12px_rgba(245,183,0,0.9)]"
                  : "bg-border"
              )}
            />

            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-accent font-bold tabular-nums">
                  DAY {String(d.day).padStart(2, "0")}
                </span>
                <span className="font-display text-2xl sm:text-3xl uppercase tracking-[0.02em] font-bold text-text flex items-center gap-2">
                  <span>{d.from}</span>
                  <ArrowRight className="w-4 h-4 text-accent flex-shrink-0" />
                  <span>{d.to}</span>
                </span>
              </div>

              {d.km && (
                <span className="font-mono text-sm font-bold text-accent-2 tabular-nums">
                  {d.km} km
                </span>
              )}
            </div>

            {/* Proportional daily distance bar */}
            {d.km && (
              <div className="mt-3 h-[2px] w-full max-w-md bg-border/60 overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-500",
                    active ? "bg-accent" : "bg-accent-2/60"
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}

            {d.note && (
              <p className="mt-3 text-sm text-muted leading-relaxed max-w-3xl">
                {d.note}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}
