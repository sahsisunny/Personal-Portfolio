"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

/**
 * Minimalist architectural instrument backdrop for the redesigned /rides realm:
 * - Subtle hairline vertical latitude/longitude rule grid along edges
 * - Quiet topographic elevation rings drifting off-canvas
 * - Soft ambient signal-amber & glacier-ice atmospheric horizon
 * - Fine carbon noise gradient without visual clutter behind photos or prose
 */
export function RiderBackgroundEffects() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none"
    >
      {/* 1. Architectural column alignment hairlines (desktop) */}
      <div className="hidden lg:block mx-auto max-w-[1440px] h-full px-8">
        <div className="grid grid-cols-4 h-full border-x border-border/35">
          <div className="border-r border-border/20" />
          <div className="border-r border-border/20" />
          <div className="border-r border-border/20" />
        </div>
      </div>

      {/* 2. Calm ambient top horizon wash */}
      <div
        className="absolute -top-48 left-1/2 -translate-x-1/2 w-[120vw] max-w-[1400px] h-[520px] rounded-full blur-[140px] opacity-60 dark:opacity-100"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(245,183,0,0.08) 0%, rgba(108,229,232,0.05) 45%, transparent 72%)",
        }}
      />

      {/* 3. Subtle topographic contour arcs (top-right corner) */}
      <div
        className={`absolute -top-44 -right-44 w-[520px] h-[520px] opacity-20 dark:opacity-[0.14] ${
          prefersReducedMotion ? "" : "animate-[spin_90s_linear_infinite]"
        }`}
      >
        <svg viewBox="0 0 400 400" fill="none" className="w-full h-full">
          <circle cx="200" cy="200" r="192" stroke="var(--accent-2)" strokeWidth="0.8" strokeDasharray="6 14" />
          <circle cx="200" cy="200" r="158" stroke="var(--border)" strokeWidth="1" />
          <circle cx="200" cy="200" r="122" stroke="var(--accent)" strokeWidth="0.8" strokeDasharray="24 18" />
          <circle cx="200" cy="200" r="84" stroke="var(--border)" strokeWidth="1" />
        </svg>
      </div>

      {/* 4. Faint elevation degree ticks on right viewport edge */}
      <div className="hidden xl:flex fixed right-3 top-1/2 -translate-y-1/2 flex-col items-end gap-2 opacity-25">
        {Array.from({ length: 11 }).map((_, i) => (
          <span
            key={i}
            className={`h-px bg-text ${i % 5 === 0 ? "w-3.5" : "w-1.5"}`}
          />
        ))}
      </div>
    </div>
  );
}
