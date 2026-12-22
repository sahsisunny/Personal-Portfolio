"use client";

import * as React from "react";

/**
 * Razor-thin top scroll progress telemetry line for /rides pages.
 * Pure CSS Scroll-Driven Animations where supported, rAF fallback otherwise.
 */
export function RideScrollProgress() {
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const hasNative =
      typeof CSS !== "undefined" &&
      CSS.supports("(animation-timeline: scroll()) and (animation-range: 0% 100%)");
    if (hasNative) return;

    let rafId: number | null = null;
    const update = () => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      el.style.transform = `scaleX(${Math.max(0, Math.min(1, window.scrollY / maxScroll)).toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 inset-x-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="ride-scroll-progress-bar h-full w-full origin-left bg-gradient-to-r from-accent-2 to-accent"
      />
    </div>
  );
}
