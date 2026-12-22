"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { playFuturisticBikeSound, type SoundHandle } from "@/components/rides/ride-audio";

type Phase = "idle" | "entering" | "exiting";

interface TransitionOrigin {
  x: number;
  y: number;
  radius: number;
}

interface RideTransitionContextValue {
  startRideTransition: (href: string, origin?: { x: number; y: number }) => void;
  prefetchRide: (href: string) => void;
  isTransitioning: boolean;
}

const RideTransitionContext = React.createContext<RideTransitionContextValue | null>(null);

// Full futuristic launch sequence timing (~2.6s total including exit lift)
const NAVIGATE_AT_MS = 640;
const MIN_HOLD_MS = 2050;
const EXIT_DURATION_MS = 540;
const SAFETY_TIMEOUT_MS = 6000;

const ARC_RADIUS = 132;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;

const SPEED_STREAKS = [
  { top: "10%", width: "42vw", delay: "140ms", duration: "560ms", opacity: 0.24, color: "#E1AD1C" },
  { top: "19%", width: "28vw", delay: "320ms", duration: "480ms", opacity: 0.16, color: "#7FC8C2" },
  { top: "29%", width: "50vw", delay: "210ms", duration: "620ms", opacity: 0.22, color: "#E1AD1C" },
  { top: "41%", width: "32vw", delay: "410ms", duration: "520ms", opacity: 0.14, color: "#7FC8C2" },
  { top: "63%", width: "46vw", delay: "160ms", duration: "580ms", opacity: 0.2, color: "#E1AD1C" },
  { top: "74%", width: "30vw", delay: "380ms", duration: "500ms", opacity: 0.16, color: "#7FC8C2" },
  { top: "86%", width: "38vw", delay: "260ms", duration: "540ms", opacity: 0.2, color: "#E1AD1C" },
];

/**
 * Matches the audio RPM envelope in ride-audio.ts so the live speed, RPM bar,
 * and gear indicator stay locked 1:1 with the firing pulses and gear-shift clicks.
 */
function sampleTelemetry(elapsedMs: number): { speed: number; rpm: number; gear: string; status: string } {
  const p = Math.max(0, Math.min(1, elapsedMs / MIN_HOLD_MS));
  let rpm = 0.12;
  let gear = "N";
  let status = "IGNITION ONLINE";

  if (p < 0.14) {
    rpm = 0.12 + (p / 0.14) * 0.18;
    gear = "N";
    status = "IGNITION ONLINE";
  } else if (p < 0.36) {
    rpm = 0.3 + ((p - 0.14) / 0.22) * 0.56;
    gear = "1";
    status = "ENGAGING DRIVE";
  } else if (p < 0.44) {
    rpm = 0.86 - ((p - 0.36) / 0.08) * 0.42;
    gear = "2";
    status = "SHIFTING 1 → 2";
  } else if (p < 0.72) {
    rpm = 0.44 + ((p - 0.44) / 0.28) * 0.5;
    gear = "2";
    status = "ENTERING /RIDES";
  } else if (p < 0.79) {
    rpm = 0.94 - ((p - 0.72) / 0.07) * 0.26;
    gear = "3";
    status = "SHIFTING 2 → 3";
  } else {
    rpm = Math.min(1, 0.68 + ((p - 0.79) / 0.16) * 0.32);
    gear = "3";
    status = "ROUTE LOCKED";
  }

  // Smoothly climb speed 0 -> 142 km/h with realistic ease-in-out
  const speed = Math.round(142 * (1 - Math.pow(1 - p, 2.2)));
  return { speed, rpm, gear, status };
}

function FuturisticBikeSvg() {
  return (
    <svg
      viewBox="0 0 280 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="ride-bike-chassis w-[230px] sm:w-[300px] h-auto overflow-visible"
      style={{ transformBox: "view-box" }}
    >
      <defs>
        {/* Warm sweeping headlamp beam */}
        <linearGradient id="ride-headlight-beam" x1="214" y1="48" x2="298" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE999" stopOpacity="0.72" />
          <stop offset="45%" stopColor="#E1AD1C" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#E1AD1C" stopOpacity="0" />
        </linearGradient>

        {/* Energy trail shooting off the rear wheel/exhaust */}
        <linearGradient id="ride-exhaust-trail" x1="48" y1="84" x2="-48" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E1AD1C" stopOpacity="0.88" />
          <stop offset="50%" stopColor="#7FC8C2" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#7FC8C2" stopOpacity="0" />
        </linearGradient>

        {/* Tire rim glow */}
        <radialGradient id="ride-wheel-glow" cx="50%" cy="50%" r="50%">
          <stop offset="65%" stopColor="#E1AD1C" stopOpacity="0" />
          <stop offset="92%" stopColor="#E1AD1C" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#7FC8C2" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Headlight Volumetric Cone */}
      <polygon
        points="214,44 298,22 298,86 214,54"
        fill="url(#ride-headlight-beam)"
        className="ride-headlight-flare"
      />

      {/* Exhaust Energy Jet Stream */}
      <g className="ride-exhaust-jet" style={{ transformBox: "view-box" }}>
        <line x1="48" y1="84" x2="-44" y2="84" stroke="url(#ride-exhaust-trail)" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="44" y1="78" x2="-18" y2="78" stroke="url(#ride-exhaust-trail)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        <line x1="44" y1="90" x2="-24" y2="90" stroke="url(#ride-exhaust-trail)" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
      </g>

      {/* Ground contact shadow glow */}
      <ellipse cx="132" cy="107" rx="92" ry="4" fill="#E1AD1C" opacity="0.18" />

      {/* Rear Wheel */}
      <g transform="translate(64, 82)">
        <circle r="27" fill="url(#ride-wheel-glow)" />
        <g className="ride-wheel-spin" style={{ transformOrigin: "0px 0px" }}>
          <circle r="23" stroke="#E1AD1C" strokeWidth="3" />
          <circle r="18.5" stroke="#7FC8C2" strokeWidth="1.1" strokeDasharray="5 4" opacity="0.9" />
          <circle r="10" stroke="#C2AE8F" strokeWidth="1" opacity="0.65" />
          <line x1="-18" y1="0" x2="18" y2="0" stroke="#C2AE8F" strokeWidth="1.1" opacity="0.8" />
          <line x1="0" y1="-18" x2="0" y2="18" stroke="#C2AE8F" strokeWidth="1.1" opacity="0.8" />
          <line x1="-12.7" y1="-12.7" x2="12.7" y2="12.7" stroke="#C2AE8F" strokeWidth="0.9" opacity="0.65" />
          <line x1="12.7" y1="-12.7" x2="-12.7" y2="12.7" stroke="#C2AE8F" strokeWidth="0.9" opacity="0.65" />
        </g>
        <circle r="3.6" fill="#E1AD1C" stroke="#060D12" strokeWidth="1.5" />
      </g>

      {/* Front Wheel */}
      <g transform="translate(198, 82)">
        <circle r="27" fill="url(#ride-wheel-glow)" />
        <g className="ride-wheel-spin" style={{ transformOrigin: "0px 0px" }}>
          <circle r="23" stroke="#E1AD1C" strokeWidth="3" />
          <circle r="18.5" stroke="#7FC8C2" strokeWidth="1.1" strokeDasharray="5 4" opacity="0.9" />
          <circle r="10" stroke="#C2AE8F" strokeWidth="1" opacity="0.65" />
          <line x1="-18" y1="0" x2="18" y2="0" stroke="#C2AE8F" strokeWidth="1.1" opacity="0.8" />
          <line x1="0" y1="-18" x2="0" y2="18" stroke="#C2AE8F" strokeWidth="1.1" opacity="0.8" />
          <line x1="-12.7" y1="-12.7" x2="12.7" y2="12.7" stroke="#C2AE8F" strokeWidth="0.9" opacity="0.65" />
          <line x1="12.7" y1="-12.7" x2="-12.7" y2="12.7" stroke="#C2AE8F" strokeWidth="0.9" opacity="0.65" />
        </g>
        <circle r="3.6" fill="#E1AD1C" stroke="#060D12" strokeWidth="1.5" />
      </g>

      {/* Sleek Wireframe Cruiser Chassis (draw-in animation via pathLength=1) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Exhaust muffler + header pipe */}
        <path
          d="M48 84 H116 L138 72"
          stroke="#7FC8C2"
          strokeWidth="2.8"
          pathLength={1}
          className="ride-wire-draw"
        />
        {/* Swingarm + lower cradle + engine block */}
        <path
          d="M64 82 H112 L126 56 H162 L176 42"
          stroke="#E1AD1C"
          strokeWidth="2.4"
          pathLength={1}
          className="ride-wire-draw"
        />
        <path
          d="M112 82 L134 82 L152 62 H126 Z"
          stroke="#C2AE8F"
          strokeWidth="1.6"
          fill="rgba(127,200,194,0.08)"
          pathLength={1}
          className="ride-wire-draw"
        />
        {/* Engine cylinder cooling fins */}
        <line x1="131" y1="68" x2="146" y2="68" stroke="#7FC8C2" strokeWidth="1.2" opacity="0.7" />
        <line x1="130" y1="73" x2="144" y2="73" stroke="#7FC8C2" strokeWidth="1.2" opacity="0.7" />

        {/* Rear fender & taillight */}
        <path
          d="M36 74 C44 52 72 48 88 60"
          stroke="#E1AD1C"
          strokeWidth="2.4"
          pathLength={1}
          className="ride-wire-draw"
        />
        <rect x="33" y="65" width="5" height="6" rx="1.5" fill="#ef4444" />

        {/* Sculpted Cruiser Teardrop Fuel Tank */}
        <path
          d="M118 54 C124 38 156 34 174 44 C166 56 142 58 118 54 Z"
          stroke="#F4F5F2"
          strokeWidth="2.2"
          fill="rgba(225,173,28,0.12)"
          pathLength={1}
          className="ride-wire-draw"
        />

        {/* Stepped Touring Seat & Tail */}
        <path
          d="M72 56 H108 L120 53"
          stroke="#F4F5F2"
          strokeWidth="3.2"
          pathLength={1}
          className="ride-wire-draw"
        />
        <path
          d="M54 54 H72"
          stroke="#C2AE8F"
          strokeWidth="2.4"
          pathLength={1}
          className="ride-wire-draw"
        />

        {/* Front Telescopic Fork, Riser & Handlebar */}
        <path
          d="M198 82 L176 34 L160 32"
          stroke="#F4F5F2"
          strokeWidth="2.6"
          pathLength={1}
          className="ride-wire-draw"
        />
        {/* Front Fender */}
        <path
          d="M174 66 C188 52 212 52 222 66"
          stroke="#7FC8C2"
          strokeWidth="2"
          pathLength={1}
          className="ride-wire-draw"
        />

        {/* Round Futuristic Headlamp */}
        <circle cx="206" cy="48" r="6.5" fill="#FFE999" stroke="#E1AD1C" strokeWidth="1.8" />
        <circle cx="206" cy="48" r="3" fill="#FFFFFF" />
      </g>
    </svg>
  );
}

export function RideTransitionProvider({
  children,
  sound = true,
}: {
  children: React.ReactNode;
  sound?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [phase, setPhase] = React.useState<Phase>("idle");
  const [origin, setOrigin] = React.useState<TransitionOrigin>({ x: 0, y: 0, radius: 1200 });
  const [telemetry, setTelemetry] = React.useState({
    speed: 0,
    rpm: 0.12,
    gear: "N",
    status: "IGNITION ONLINE",
  });

  const targetPathRef = React.useRef<string | null>(null);
  const startedAtRef = React.useRef<number>(0);
  const navigatedRef = React.useRef(false);
  const phaseRef = React.useRef<Phase>("idle");
  const soundRef = React.useRef<SoundHandle | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const timersRef = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const stopRaf = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const schedule = React.useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const stopSound = React.useCallback(() => {
    if (soundRef.current) {
      soundRef.current.stop();
      soundRef.current = null;
    }
  }, []);

  const beginExit = React.useCallback(() => {
    if (phaseRef.current !== "entering") return;
    clearTimers();
    stopRaf();
    stopSound();
    phaseRef.current = "exiting";
    setPhase("exiting");

    schedule(() => {
      phaseRef.current = "idle";
      targetPathRef.current = null;
      navigatedRef.current = false;
      setPhase("idle");
    }, EXIT_DURATION_MS);
  }, [clearTimers, stopRaf, stopSound, schedule]);

  // Live speed / RPM / gear telemetry loop synced with the engine firing pulses
  React.useEffect(() => {
    if (phase !== "entering") return;

    const tick = (now: number) => {
      const elapsed = now - startedAtRef.current;
      setTelemetry(sampleTelemetry(elapsed));
      if (phaseRef.current === "entering") {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
    return () => stopRaf();
  }, [phase, stopRaf]);

  // Exit once /rides has mounted AND minimum launch sequence has played
  React.useEffect(() => {
    if (phase !== "entering" || !targetPathRef.current) return;
    if (pathname !== targetPathRef.current) return;

    const elapsed = performance.now() - startedAtRef.current;
    const remaining = Math.max(0, MIN_HOLD_MS - elapsed);

    if (remaining === 0) {
      beginExit();
    } else {
      schedule(beginExit, remaining);
    }
  }, [pathname, phase, beginExit, schedule]);

  React.useEffect(() => {
    return () => {
      clearTimers();
      stopRaf();
      stopSound();
    };
  }, [clearTimers, stopRaf, stopSound]);

  const prefetchRide = React.useCallback(
    (href: string) => {
      router.prefetch(href);
    },
    [router]
  );

  const startRideTransition = React.useCallback(
    (href: string, clickOrigin?: { x: number; y: number }) => {
      const targetPath = href.split("?")[0].split("#")[0];

      if (
        typeof window === "undefined" ||
        pathname === targetPath ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        router.push(href);
        return;
      }

      if (phaseRef.current !== "idle") return;

      clearTimers();
      stopRaf();
      stopSound();

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const x = clickOrigin ? clickOrigin.x : vw / 2;
      const y = clickOrigin ? clickOrigin.y : vh / 2;
      const radius = Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)));

      targetPathRef.current = targetPath;
      startedAtRef.current = performance.now();
      navigatedRef.current = false;
      phaseRef.current = "entering";
      window.__ridePortalAt = Date.now();

      setTelemetry({ speed: 0, rpm: 0.12, gear: "N", status: "IGNITION ONLINE" });
      setOrigin({ x, y, radius });
      setPhase("entering");

      // Play upgraded discrete-pulse + turbine launch audio inside user click gesture
      if (sound) {
        soundRef.current = playFuturisticBikeSound(MIN_HOLD_MS / 1000);
      }

      router.prefetch(href);

      schedule(() => {
        if (!navigatedRef.current) {
          navigatedRef.current = true;
          router.push(href);
        }
      }, NAVIGATE_AT_MS);

      schedule(() => {
        beginExit();
      }, SAFETY_TIMEOUT_MS);
    },
    [pathname, router, sound, clearTimers, stopRaf, stopSound, schedule, beginExit]
  );

  const value = React.useMemo(
    () => ({
      startRideTransition,
      prefetchRide,
      isTransitioning: phase !== "idle",
    }),
    [startRideTransition, prefetchRide, phase]
  );

  const cssVars = {
    "--ride-origin-x": `${origin.x}px`,
    "--ride-origin-y": `${origin.y}px`,
    "--ride-origin-r": `${origin.radius}px`,
  } as React.CSSProperties;

  const rpmStrokeOffset = ARC_CIRCUMFERENCE * (1 - Math.max(0.04, telemetry.rpm * 0.78));
  const isRedline = telemetry.rpm >= 0.84;

  return (
    <RideTransitionContext.Provider value={value}>
      {children}

      {phase !== "idle" && (
        <div
          aria-hidden="true"
          style={cssVars}
          className={`ride-transition-overlay fixed inset-0 z-[10000] overflow-hidden select-none ${
            phase === "entering"
              ? "ride-transition-enter pointer-events-auto"
              : "ride-transition-exit pointer-events-none"
          }`}
        >
          {/* Deep midnight cockpit asphalt */}
          <div className="absolute inset-0 bg-[#060D12]" />

          {/* Faint futuristic scanline texture */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent, transparent 3px, rgba(127,200,194,0.45) 3px, rgba(127,200,194,0.45) 4px)",
            }}
          />

          {/* 3D Perspective Neon Highway rushing toward the viewer */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[52vh] overflow-hidden"
            style={{ perspective: "460px" }}
          >
            <div
              className="ride-highway-grid absolute left-1/2 -bottom-[35%] w-[220%] h-[200%] -translate-x-1/2 origin-bottom"
              style={{
                transform: "translateX(-50%) rotateX(70deg)",
                backgroundImage:
                  "linear-gradient(to right, rgba(127,200,194,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(225,173,28,0.22) 1px, transparent 1px)",
                backgroundSize: "72px 64px",
              }}
            />
            {/* Glowing highway lane centerline dashes */}
            <div
              className="absolute left-1/2 -bottom-[30%] w-2 h-[190%] -translate-x-1/2 origin-bottom"
              style={{ transform: "translateX(-50%) rotateX(70deg)" }}
            >
              <div className="ride-highway-dashes h-[200%] w-full bg-[repeating-linear-gradient(to_bottom,transparent,transparent_36px,#E1AD1C_36px,#E1AD1C_82px)] opacity-80" />
            </div>
            {/* Fade horizon into dark cockpit sky */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(to bottom, #060D12 0%, rgba(6,13,18,0.65) 28%, transparent 72%, rgba(6,13,18,0.35) 100%)",
              }}
            />
          </div>

          {/* Horizon light flare */}
          <div
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-64"
            style={{
              background:
                "radial-gradient(ellipse 55% 38% at 50% 50%, rgba(225,173,28,0.24) 0%, rgba(127,200,194,0.12) 48%, transparent 78%)",
            }}
          />

          {/* Milestone-yellow shockwave ring from click point */}
          {phase === "entering" && (
            <span
              className="ride-transition-ring pointer-events-none absolute h-40 w-40 rounded-full border-2 border-[#E1AD1C]"
              style={{
                left: origin.x - 80,
                top: origin.y - 80,
              }}
            />
          )}

          {/* Warp speed streaks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {SPEED_STREAKS.map((streak, i) => (
              <span
                key={i}
                className="ride-transition-streak absolute right-0 h-[1.5px] rounded-full"
                style={
                  {
                    top: streak.top,
                    width: streak.width,
                    background: `linear-gradient(to left, transparent, ${streak.color}, transparent)`,
                    animationDelay: streak.delay,
                    animationDuration: streak.duration,
                    "--streak-opacity": streak.opacity,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>

          {/* Futuristic HUD Frame Corner Brackets */}
          <div className="pointer-events-none absolute inset-5 sm:inset-8">
            <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[#7FC8C2]/55" />
            <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-[#7FC8C2]/55" />
            <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[#E1AD1C]/65" />
            <span className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#E1AD1C]/65" />
          </div>

          {/* Center Holographic Cockpit Stage */}
          <div
            className={`relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center transition-[opacity,transform] duration-300 ${
              phase === "exiting" ? "opacity-0 -translate-y-8 scale-95" : "opacity-100"
            }`}
          >
            {/* Top Status Pill */}
            <div className="ride-hud-fade mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#7FC8C2]/30 bg-[#0B1720]/70 px-4 py-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#7FC8C2] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E1AD1C] shadow-[0_0_8px_#E1AD1C]" />
              <span>{telemetry.status}</span>
              <span className="text-white/30">·</span>
              <span className="text-[#C2AE8F]">/rides</span>
            </div>

            {/* Dual-Ring Orbital HUD surrounding the Animated Wireframe Motorcycle */}
            <div className="relative flex items-center justify-center w-[280px] h-[190px] sm:w-[360px] sm:h-[220px]">
              {/* Outer counter-rotating radar ring */}
              <svg
                viewBox="0 0 300 300"
                fill="none"
                className="pointer-events-none absolute w-[260px] h-[260px] sm:w-[310px] sm:h-[310px] opacity-40 ride-hud-orbit-slow"
              >
                <circle
                  cx="150"
                  cy="150"
                  r="142"
                  stroke="#7FC8C2"
                  strokeWidth="1"
                  strokeDasharray="18 12 4 12"
                />
              </svg>

              {/* Dynamic RPM Radial Ring */}
              <svg
                viewBox="0 0 300 300"
                fill="none"
                className="pointer-events-none absolute w-[240px] h-[240px] sm:w-[288px] sm:h-[288px] -rotate-90"
              >
                <circle
                  cx="150"
                  cy="150"
                  r={ARC_RADIUS}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="3"
                />
                <circle
                  cx="150"
                  cy="150"
                  r={ARC_RADIUS}
                  stroke={isRedline ? "#ef4444" : "#E1AD1C"}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={ARC_CIRCUMFERENCE.toFixed(2)}
                  strokeDashoffset={rpmStrokeOffset.toFixed(2)}
                  style={{ transition: "stroke-dashoffset 60ms linear, stroke 120ms ease" }}
                />
              </svg>

              {/* Animated Wireframe Motorcycle */}
              <div className="relative z-10 -translate-y-1">
                <FuturisticBikeSvg />
              </div>
            </div>

            {/* Live Futuristic Telemetry Console */}
            <div className="ride-hud-fade mt-2 space-y-3">
              <p
                className="font-display text-4xl sm:text-5xl font-bold tracking-[0.06em] text-white leading-none drop-shadow-[0_0_24px_rgba(225,173,28,0.28)]"
                style={{ fontFamily: "var(--font-barlow-condensed)" }}
              >
                ON TWO WHEELS
              </p>

              {/* Speed / RPM / Gear Strip */}
              <div className="mx-auto inline-flex items-center divide-x divide-white/15 rounded-xl border border-white/15 bg-[#0B1720]/80 backdrop-blur-md font-mono shadow-lg">
                <div className="px-4 py-2 text-left min-w-[92px]">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-[#C2AE8F]">Speed</div>
                  <div className="text-lg font-bold tabular-nums text-white leading-tight">
                    {String(telemetry.speed).padStart(3, "0")}
                    <span className="ml-1 text-[10px] font-normal text-white/50">KM/H</span>
                  </div>
                </div>
                <div className="px-4 py-2 text-center min-w-[68px]">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-[#C2AE8F]">Gear</div>
                  <div
                    className={`text-lg font-bold leading-tight ${
                      isRedline ? "text-red-400" : "text-[#E1AD1C]"
                    }`}
                  >
                    {telemetry.gear}
                  </div>
                </div>
                <div className="px-4 py-2 text-right min-w-[92px]">
                  <div className="text-[9px] uppercase tracking-[0.2em] text-[#C2AE8F]">RPM</div>
                  <div
                    className={`text-lg font-bold tabular-nums leading-tight ${
                      isRedline ? "text-red-400" : "text-[#7FC8C2]"
                    }`}
                  >
                    {(1.1 + telemetry.rpm * 6.9).toFixed(1)}
                    <span className="ml-0.5 text-[10px] font-normal text-white/50">K</span>
                  </div>
                </div>
              </div>

              <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] text-white/55">
                PATNA → LADAKH → RAMESHWARAM
              </p>
            </div>
          </div>
        </div>
      )}
    </RideTransitionContext.Provider>
  );
}

interface RideTransitionLinkProps
  extends Omit<React.ComponentPropsWithoutRef<typeof Link>, "onClick"> {
  children: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

/**
 * Drop-in Next.js <Link> that launches the futuristic motorcycle HUD portal
 * transition when navigating to /rides, while preserving Cmd/Ctrl/Shift/middle-click,
 * keyboard accessibility, and prefers-reduced-motion behavior.
 */
export function RideTransitionLink({
  href,
  children,
  onClick,
  onPointerEnter,
  onFocus,
  ...props
}: RideTransitionLinkProps) {
  const ctx = React.useContext(RideTransitionContext);
  const hrefString = typeof href === "string" ? href : href.pathname ?? "/rides";

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    if (
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      (props.target && props.target !== "_self")
    ) {
      return;
    }

    if (!ctx) return;

    e.preventDefault();

    let x = e.clientX;
    let y = e.clientY;
    if (x === 0 && y === 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }

    ctx.startRideTransition(hrefString, { x, y });
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      onPointerEnter={(e) => {
        ctx?.prefetchRide(hrefString);
        onPointerEnter?.(e);
      }}
      onFocus={(e) => {
        ctx?.prefetchRide(hrefString);
        onFocus?.(e);
      }}
      {...props}
    >
      {children}
    </Link>
  );
}
