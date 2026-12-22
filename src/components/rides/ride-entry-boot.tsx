"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

type BootPhase = "hidden" | "booting" | "exiting";

const BOOT_HOLD_MS = 1150;
const BOOT_EXIT_MS = 480;

declare global {
  interface Window {
    __ridePortalAt?: number;
  }
}

/**
 * Minimalist automotive instrument-cluster ignition sweep on direct visits
 * to any /rides/* route. Uses a clean horizontal split-shutter reveal.
 * Automatically skips when arriving through the "Read the rides" portal.
 */
export function RideEntryBoot() {
  const pathname = usePathname();
  const [phase, setPhase] = React.useState<BootPhase>("hidden");
  const [progress, setProgress] = React.useState(0);

  const timersRef = React.useRef<number[]>([]);
  const rafRef = React.useRef<number | null>(null);
  const dismissedRef = React.useRef(false);

  const finishBoot = React.useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setProgress(100);
    setPhase("exiting");
    const exitId = window.setTimeout(() => {
      setPhase("hidden");
    }, BOOT_EXIT_MS);
    timersRef.current.push(exitId);
  }, []);

  React.useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lastPortal = window.__ridePortalAt ?? 0;
    if (Date.now() - lastPortal < 6000) return;

    dismissedRef.current = false;
    const start = performance.now();

    const tick = (now: number) => {
      if (dismissedRef.current) return;
      const p = Math.min(1, (now - start) / BOOT_HOLD_MS);
      const eased = 1 - Math.pow(1 - p, 2.4);
      setProgress(Math.round(eased * 100));
      if (p < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame((now) => {
      if (dismissedRef.current) return;
      setPhase("booting");
      setProgress(0);
      tick(now);
    });

    const autoExitId = window.setTimeout(finishBoot, BOOT_HOLD_MS);
    timersRef.current.push(autoExitId);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") finishBoot();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [finishBoot]);

  if (phase === "hidden") return null;

  const isExiting = phase === "exiting";
  const routeTag = (pathname || "/rides").toUpperCase();

  return (
    <div
      role="presentation"
      onClick={finishBoot}
      className={`fixed inset-0 z-[9998] overflow-hidden select-none ${
        isExiting ? "pointer-events-none" : "pointer-events-auto cursor-pointer"
      }`}
    >
      {/* Top Split Shutter */}
      <div
        className={`absolute inset-x-0 top-0 h-1/2 bg-[#05080B] border-b border-white/10 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isExiting ? "-translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Bottom Split Shutter */}
      <div
        className={`absolute inset-x-0 bottom-0 h-1/2 bg-[#05080B] border-t border-white/10 transition-transform duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
          isExiting ? "translate-y-full" : "translate-y-0"
        }`}
      />

      {/* Center Minimalist Instrument Bar */}
      <div
        className={`relative z-10 flex h-full w-full flex-col items-center justify-center px-6 transition-[opacity,transform] duration-250 ${
          isExiting ? "opacity-0 scale-95" : "opacity-100 scale-100"
        }`}
      >
        <div className="w-full max-w-sm space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#6CE5E8]">
                {routeTag}
              </p>
              <p
                className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-[0.04em] text-[#F4F1EA] leading-none mt-1"
                style={{ fontFamily: "var(--font-barlow-condensed)" }}
              >
                On Two Wheels
              </p>
            </div>
            <span className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#F5B700] leading-none">
              {String(progress).padStart(3, "0")}
              <span className="text-xs font-normal text-white/40 ml-0.5">%</span>
            </span>
          </div>

          {/* Razor horizon sweep line */}
          <div className="relative h-[2px] w-full bg-white/10 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6CE5E8] to-[#F5B700] transition-[width] duration-75 linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            <span>Meteor 350 · Solo Logbook</span>
            <span>Tap / Esc</span>
          </div>
        </div>
      </div>
    </div>
  );
}
