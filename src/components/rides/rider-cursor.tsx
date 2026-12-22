"use client";

import * as React from "react";

type CursorMode = "default" | "interactive" | "card" | "checkbox" | "map";

const CHECKBOX_SELECTOR = "[role='checkbox']";
const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "[role='button']",
  "summary",
  "label[for]",
  "[data-cursor='interactive']",
].join(",");

const NATIVE_CURSOR_SELECTOR = [
  "iframe",
  "input",
  "textarea",
  "select",
  "[contenteditable='true']",
].join(",");

const MIN_ANGLE = -130;
const MAX_ANGLE = 130;
const ARC_RADIUS = 15.5;
const ARC_SPAN_DEG = MAX_ANGLE - MIN_ANGLE;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS * (ARC_SPAN_DEG / 360);

function polarToCartesian(cx: number, cy: number, r: number, angleFromTopDeg: number) {
  const rad = ((angleFromTopDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startDeg: number, endDeg: number) {
  const start = polarToCartesian(cx, cy, r, startDeg);
  const end = polarToCartesian(cx, cy, r, endDeg);
  const largeArcFlag = endDeg - startDeg <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

const FULL_ARC_PATH = describeArc(22, 22, ARC_RADIUS, MIN_ANGLE, MAX_ANGLE);
const REDLINE_ARC_PATH = describeArc(22, 22, ARC_RADIUS, 78, MAX_ANGLE);

const TICKS = Array.from({ length: 11 }, (_, i) => {
  const deg = MIN_ANGLE + (i * ARC_SPAN_DEG) / 10;
  const isMajor = i % 2 === 0;
  const isRedline = deg >= 78;
  const outer = polarToCartesian(22, 22, 17.5, deg);
  const inner = polarToCartesian(22, 22, isMajor ? 13.4 : 14.8, deg);
  return {
    x1: inner.x.toFixed(2),
    y1: inner.y.toFixed(2),
    x2: outer.x.toFixed(2),
    y2: outer.y.toFixed(2),
    isMajor,
    isRedline,
  };
});

/**
 * Original motorcycle RPM tachometer / gear-gauge cursor with fixed zero-lag behavior:
 * - Dial housing and center pin snap 1:1 to e.clientX / e.clientY inside pointermove
 *   (no lerp drag, no SVG drop-shadow filter contention).
 * - Calm, consistent scale over large clickable cards; revs to redline only on
 *   compact controls (buttons, nav links, checkboxes).
 * - Click emits a crisp throttle blip + expanding ring.
 */
export function RiderCursor() {
  const [enabled, setEnabled] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [mode, setMode] = React.useState<CursorMode>("default");
  const [pressed, setPressed] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const needleRef = React.useRef<SVGGElement>(null);
  const progressArcRef = React.useRef<SVGPathElement>(null);
  const pulseRef = React.useRef<HTMLDivElement>(null);

  const stateRef = React.useRef({
    targetX: -100,
    targetY: -100,
    prevX: -100,
    prevY: -100,
    rpmLevel: 0.08,
    blipBoost: 0,
    visible: false,
    mode: "default" as CursorMode,
    reducedMotion: false,
    lastTime: 0,
  });

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setEnabled(pointerQuery.matches);
      setReducedMotion(motionQuery.matches);
      stateRef.current.reducedMotion = motionQuery.matches;
    };

    sync();
    pointerQuery.addEventListener("change", sync);
    motionQuery.addEventListener("change", sync);
    return () => {
      pointerQuery.removeEventListener("change", sync);
      motionQuery.removeEventListener("change", sync);
    };
  }, []);

  React.useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      root.classList.remove("rides-cursor-active");
      return;
    }
    root.classList.add("rides-cursor-active");
    return () => {
      root.classList.remove("rides-cursor-active");
    };
  }, [enabled]);

  React.useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    const state = stateRef.current;

    const applyGauge = (needleAngle: number, normalizedRpm: number) => {
      if (needleRef.current) {
        needleRef.current.style.transform = `rotate(${needleAngle.toFixed(1)}deg)`;
      }
      if (progressArcRef.current) {
        const clamped = Math.max(0.02, Math.min(1, normalizedRpm));
        progressArcRef.current.style.strokeDashoffset = `${(ARC_CIRCUMFERENCE * (1 - clamped)).toFixed(1)}`;
      }
    };

    const tick = (now: number) => {
      if (!state.lastTime) state.lastTime = now;
      const dt = Math.max(0, Math.min((now - state.lastTime) / 1000, 0.05));
      state.lastTime = now;

      if (state.visible && !state.reducedMotion) {
        const dx = state.targetX - state.prevX;
        const dy = state.targetY - state.prevY;
        const dist = Math.hypot(dx, dy);
        state.prevX = state.targetX;
        state.prevY = state.targetY;

        const speedPxPerSec = dt > 0 ? dist / dt : 0;
        const speedRpm = Math.min(1, speedPxPerSec / 1400);

        const idleFlutter = Math.sin(now * 0.02) * 0.01;
        const baseRpm =
          state.mode === "interactive" || state.mode === "checkbox"
            ? 0.84
            : state.mode === "map"
              ? 0.45
              : state.mode === "card"
                ? 0.22
                : 0.08 + idleFlutter;

        state.blipBoost = Math.max(0, state.blipBoost - dt * 2.8);
        const targetRpm = Math.min(1, Math.max(baseRpm, speedRpm) + state.blipBoost);
        const rate = targetRpm > state.rpmLevel ? 18 : 8;
        state.rpmLevel += (targetRpm - state.rpmLevel) * Math.min(1, dt * rate);

        applyGauge(MIN_ANGLE + state.rpmLevel * ARC_SPAN_DEG, state.rpmLevel);
      }

      if (!state.reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resolveTarget = (target: EventTarget | null): { hide: boolean; nextMode: CursorMode } => {
      if (!(target instanceof Element)) return { hide: false, nextMode: "default" };
      if (target.closest(NATIVE_CURSOR_SELECTOR)) return { hide: true, nextMode: "default" };
      if (target.closest(CHECKBOX_SELECTOR)) return { hide: false, nextMode: "checkbox" };

      const interactiveEl = target.closest(INTERACTIVE_SELECTOR);
      if (interactiveEl) {
        const rect = interactiveEl.getBoundingClientRect();
        // Large clickable cards keep the gauge calm instead of jumping to redline across the whole card
        if (rect.width > 300 || rect.height > 96) {
          return { hide: false, nextMode: "card" };
        }
        return { hide: false, nextMode: "interactive" };
      }

      if (target.closest(".maplibregl-canvas")) return { hide: false, nextMode: "map" };
      return { hide: false, nextMode: "default" };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") {
        if (state.visible) {
          state.visible = false;
          setVisible(false);
        }
        return;
      }

      const { hide, nextMode } = resolveTarget(e.target);

      if (hide) {
        if (state.visible) {
          state.visible = false;
          setVisible(false);
        }
        return;
      }

      // Snap the ENTIRE gauge + center pin 1:1 immediately to pointer coordinates
      state.targetX = e.clientX;
      state.targetY = e.clientY;
      if (rootRef.current) {
        rootRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      if (!state.visible) {
        state.prevX = e.clientX;
        state.prevY = e.clientY;
        state.visible = true;
        setVisible(true);
      }

      if (state.mode !== nextMode) {
        state.mode = nextMode;
        setMode(nextMode);
      }

      if (state.reducedMotion) {
        const staticRpm =
          nextMode === "interactive" || nextMode === "checkbox"
            ? 0.85
            : nextMode === "map"
              ? 0.45
              : nextMode === "card"
                ? 0.22
                : 0.08;
        applyGauge(MIN_ANGLE + staticRpm * ARC_SPAN_DEG, staticRpm);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      setPressed(true);
      state.blipBoost = 0.35;

      if (!state.reducedMotion && pulseRef.current && state.visible) {
        pulseRef.current.classList.remove("rider-cursor-pulse-active");
        void pulseRef.current.offsetWidth;
        pulseRef.current.classList.add("rider-cursor-pulse-active");
      }
    };

    const handlePointerUp = () => setPressed(false);

    const handleLeave = () => {
      state.visible = false;
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    window.addEventListener("blur", handleLeave);

    if (!state.reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("blur", handleLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isRevving = mode === "interactive" || mode === "checkbox";
  const isMap = mode === "map";
  const isCard = mode === "card";
  const dialScale = pressed ? 0.9 : isRevving ? 1.12 : isMap ? 1.06 : isCard ? 1.02 : 1;

  const strokeColor =
    mode === "checkbox"
      ? "var(--success)"
      : isMap
        ? "var(--accent-2)"
        : "var(--accent)";

  const needleColor = isRevving ? "#ef4444" : strokeColor;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none"
    >
      {/* Single zero-lag GPU root pinned directly at exact (clientX, clientY) */}
      <div
        ref={rootRef}
        className={`fixed top-0 left-0 will-change-transform transition-opacity duration-100 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        {/* Click throttle-blip ring */}
        {!reducedMotion && (
          <div
            ref={pulseRef}
            className="absolute -top-5 -left-5 h-10 w-10 rounded-full border-2 border-accent opacity-0"
          />
        )}

        {/* Tachometer / Gear Gauge Dial */}
        <div
          className="absolute -top-[21px] -left-[21px] h-[42px] w-[42px] transition-transform duration-120 ease-out will-change-transform"
          style={{ transform: `scale(${dialScale})` }}
        >
          <svg viewBox="0 0 44 44" fill="none" className="h-full w-full">
            {/* Contrast dial casing */}
            <circle
              cx="22"
              cy="22"
              r="19.5"
              fill="var(--surface)"
              fillOpacity="0.68"
              stroke="var(--bg)"
              strokeWidth="1.5"
            />
            {/* Outer bezel */}
            <circle
              cx="22"
              cy="22"
              r="18.6"
              stroke={strokeColor}
              strokeWidth="1.35"
              strokeOpacity="0.9"
            />
            {/* Sweep track */}
            <path
              d={FULL_ARC_PATH}
              stroke="var(--border)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity="0.85"
            />
            {/* Live RPM sweep arc */}
            <path
              ref={progressArcRef}
              d={FULL_ARC_PATH}
              stroke={needleColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray={ARC_CIRCUMFERENCE.toFixed(2)}
              strokeDashoffset={ARC_CIRCUMFERENCE.toFixed(2)}
            />
            {/* Redline band */}
            <path
              d={REDLINE_ARC_PATH}
              stroke="#ef4444"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity={isRevving ? "0.95" : "0.62"}
            />
            {/* Graduation ticks */}
            {TICKS.map((t, idx) => (
              <line
                key={idx}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.isRedline ? "#ef4444" : strokeColor}
                strokeWidth={t.isMajor ? "1.3" : "0.9"}
                strokeLinecap="round"
                strokeOpacity={t.isMajor ? "0.95" : "0.62"}
              />
            ))}
            {/* Rotating needle */}
            <g
              ref={needleRef}
              style={{ transformOrigin: "22px 22px" }}
              className="will-change-transform"
            >
              <line
                x1="22"
                y1="25.5"
                x2="22"
                y2="22"
                stroke={needleColor}
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <polygon
                points="21.1,22 22,6.2 22.9,22"
                fill={needleColor}
              />
            </g>
          </svg>
        </div>

        {/* Zero-lag center pin cap */}
        <div
          className={`absolute rounded-full border border-bg transition-[width,height,margin,background-color] duration-100 ${
            pressed || isRevving
              ? "-top-[5px] -left-[5px] h-[10px] w-[10px] bg-red-500"
              : "-top-[4px] -left-[4px] h-[8px] w-[8px] bg-accent"
          }`}
        />
      </div>
    </div>
  );
}
