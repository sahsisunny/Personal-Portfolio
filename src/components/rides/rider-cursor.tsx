"use client";

import * as React from "react";

type CursorMode = "default" | "interactive" | "map";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "[role='button']",
  "summary",
  "label[for]",
  ".cursor-pointer",
  "[data-cursor='interactive']",
].join(",");

const NATIVE_CURSOR_SELECTOR = [
  "iframe",
  "input",
  "textarea",
  "select",
  "[contenteditable='true']",
].join(",");

const MIN_ANGLE = -130; // Idle (0 RPM)
const MAX_ANGLE = 130; // Redline max
const ARC_RADIUS = 15.5;
const ARC_SPAN_DEG = MAX_ANGLE - MIN_ANGLE; // 260deg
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
 * Animated motorcycle RPM tachometer / speedometer cursor for the Rides realm.
 *
 * - Activates only on fine-pointer desktop devices (`hover: hover` and `pointer: fine`).
 * - Center pivot hotspot tracks pointer coordinates with zero lag for click accuracy.
 * - Needle revs up dynamically with cursor speed, hits the redline band on interactive hover,
 *   and blips on click — with compositor-only transforms via requestAnimationFrame.
 * - Respects `prefers-reduced-motion: reduce` and yields native cursor over inputs/iframes.
 */
export function RiderCursor() {
  const [enabled, setEnabled] = React.useState(false);
  const [visible, setVisible] = React.useState(false);
  const [mode, setMode] = React.useState<CursorMode>("default");
  const [pressed, setPressed] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  const pivotRef = React.useRef<HTMLDivElement>(null);
  const dialWrapRef = React.useRef<HTMLDivElement>(null);
  const needleRef = React.useRef<SVGGElement>(null);
  const progressArcRef = React.useRef<SVGPathElement>(null);
  const pulseWrapRef = React.useRef<HTMLDivElement>(null);
  const pulseRingRef = React.useRef<HTMLDivElement>(null);

  const stateRef = React.useRef({
    targetX: -100,
    targetY: -100,
    currentX: -100,
    currentY: -100,
    prevTargetX: -100,
    prevTargetY: -100,
    rpmLevel: 0, // 0..1 normalized
    needleAngle: MIN_ANGLE,
    blipBoost: 0,
    visible: false,
    mode: "default" as CursorMode,
    pressed: false,
    reducedMotion: false,
    lastTime: 0,
  });

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const pointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncCapabilities = () => {
      setEnabled(pointerQuery.matches);
      setReducedMotion(motionQuery.matches);
      stateRef.current.reducedMotion = motionQuery.matches;
    };

    syncCapabilities();
    pointerQuery.addEventListener("change", syncCapabilities);
    motionQuery.addEventListener("change", syncCapabilities);

    return () => {
      pointerQuery.removeEventListener("change", syncCapabilities);
      motionQuery.removeEventListener("change", syncCapabilities);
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

    const applyVisuals = (
      x: number,
      y: number,
      dialScale: number,
      needleAngle: number,
      normalizedRpm: number
    ) => {
      if (pivotRef.current) {
        pivotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }
      if (dialWrapRef.current) {
        dialWrapRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${dialScale})`;
      }
      if (needleRef.current) {
        needleRef.current.style.transform = `rotate(${needleAngle.toFixed(2)}deg)`;
      }
      if (progressArcRef.current) {
        const clamped = Math.max(0.02, Math.min(1, normalizedRpm));
        progressArcRef.current.style.strokeDashoffset = `${(ARC_CIRCUMFERENCE * (1 - clamped)).toFixed(2)}`;
      }
    };

    const tick = (now: number) => {
      if (!state.lastTime) state.lastTime = now;
      const dt = Math.min((now - state.lastTime) / 1000, 0.05);
      state.lastTime = now;

      if (state.visible) {
        if (state.reducedMotion) {
          state.currentX = state.targetX;
          state.currentY = state.targetY;
          const staticRpm = state.mode === "interactive" ? 0.85 : state.mode === "map" ? 0.45 : 0.08;
          const staticAngle = MIN_ANGLE + staticRpm * ARC_SPAN_DEG;
          applyVisuals(state.currentX, state.currentY, 1, staticAngle, staticRpm);
        } else {
          // Smooth gauge housing follow
          const ease = 1 - Math.pow(0.0005, dt);
          const lerpFactor = Math.min(0.45, Math.max(0.22, ease * 0.48));
          state.currentX += (state.targetX - state.currentX) * lerpFactor;
          state.currentY += (state.targetY - state.currentY) * lerpFactor;

          // Compute instantaneous pointer speed (px/sec)
          const dx = state.targetX - state.prevTargetX;
          const dy = state.targetY - state.prevTargetY;
          const dist = Math.hypot(dx, dy);
          state.prevTargetX = state.targetX;
          state.prevTargetY = state.targetY;

          const speedPxPerSec = dt > 0 ? dist / dt : 0;
          const speedRpm = Math.min(1, speedPxPerSec / 1450);

          // Base idle / hover / map RPM + subtle single-cylinder idle thump
          const idleFlutter = Math.sin(now * 0.022) * 0.012 + Math.sin(now * 0.047) * 0.006;
          const modeBaseRpm =
            state.mode === "interactive"
              ? 0.82
              : state.mode === "map"
                ? 0.42
                : 0.06 + idleFlutter;

          // Decay click throttle blip
          state.blipBoost = Math.max(0, state.blipBoost - dt * 2.4);

          const targetRpm = Math.min(1, Math.max(modeBaseRpm, speedRpm) + state.blipBoost);

          // Fast rev-up, slightly smoother engine-braking drop-off
          const rpmRate = targetRpm > state.rpmLevel ? 14 : 6.5;
          state.rpmLevel += (targetRpm - state.rpmLevel) * Math.min(1, dt * rpmRate);

          state.needleAngle = MIN_ANGLE + state.rpmLevel * ARC_SPAN_DEG;

          const targetScale = state.pressed
            ? 0.9
            : state.mode === "interactive"
              ? 1.18
              : state.mode === "map"
                ? 1.08
                : 1;

          applyVisuals(state.currentX, state.currentY, targetScale, state.needleAngle, state.rpmLevel);
        }
      }

      if (!state.reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resolveTargetMode = (target: EventTarget | null): { hide: boolean; nextMode: CursorMode } => {
      if (!(target instanceof Element)) {
        return { hide: false, nextMode: "default" };
      }
      if (target.closest(NATIVE_CURSOR_SELECTOR)) {
        return { hide: true, nextMode: "default" };
      }
      if (target.closest(INTERACTIVE_SELECTOR)) {
        return { hide: false, nextMode: "interactive" };
      }
      if (target.closest(".maplibregl-canvas")) {
        return { hide: false, nextMode: "map" };
      }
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

      const { hide, nextMode } = resolveTargetMode(e.target);

      if (hide) {
        if (state.visible) {
          state.visible = false;
          setVisible(false);
        }
        return;
      }

      if (!state.visible) {
        state.currentX = e.clientX;
        state.currentY = e.clientY;
        state.prevTargetX = e.clientX;
        state.prevTargetY = e.clientY;
        state.visible = true;
        setVisible(true);
      }

      state.targetX = e.clientX;
      state.targetY = e.clientY;

      if (state.mode !== nextMode) {
        state.mode = nextMode;
        setMode(nextMode);
      }

      if (state.reducedMotion) {
        state.currentX = e.clientX;
        state.currentY = e.clientY;
        const staticRpm = nextMode === "interactive" ? 0.85 : nextMode === "map" ? 0.45 : 0.08;
        applyVisuals(e.clientX, e.clientY, 1, MIN_ANGLE + staticRpm * ARC_SPAN_DEG, staticRpm);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      state.pressed = true;
      state.blipBoost = 0.35;
      setPressed(true);

      if (!state.reducedMotion && pulseWrapRef.current && pulseRingRef.current && state.visible) {
        pulseWrapRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
        pulseRingRef.current.classList.remove("rider-cursor-pulse-active");
        void pulseRingRef.current.offsetWidth;
        pulseRingRef.current.classList.add("rider-cursor-pulse-active");
      }
    };

    const handlePointerUp = () => {
      state.pressed = false;
      setPressed(false);
    };

    const handlePointerLeave = () => {
      state.visible = false;
      state.pressed = false;
      setVisible(false);
      setPressed(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    if (!state.reducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("blur", handlePointerLeave);
    };
  }, [enabled, reducedMotion]);

  if (!enabled) return null;

  const isInteractive = mode === "interactive";
  const isMap = mode === "map";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none"
    >
      {/* Click throttle-blip ring */}
      {!reducedMotion && (
        <div
          ref={pulseWrapRef}
          className="fixed top-0 left-0 h-10 w-10 will-change-transform"
        >
          <div
            ref={pulseRingRef}
            className="rider-cursor-pulse h-full w-full rounded-full border-2 border-marker opacity-0"
          />
        </div>
      )}

      {/* Motorcycle Tachometer / Speedometer Dial */}
      <div
        ref={dialWrapRef}
        className={`fixed top-0 left-0 h-11 w-11 transition-[opacity,color] duration-150 will-change-transform ${
          visible ? "opacity-100" : "opacity-0"
        } ${
          isInteractive
            ? "text-marker drop-shadow-[0_0_10px_rgba(225,173,28,0.45)]"
            : isMap
              ? "text-accent-2 drop-shadow-[0_0_8px_rgba(46,124,134,0.45)]"
              : "text-accent drop-shadow-[0_2px_6px_rgba(0,0,0,0.32)]"
        }`}
      >
        <svg viewBox="0 0 44 44" fill="none" className="h-full w-full overflow-visible">
          {/* Contrast dial casing */}
          <circle
            cx="22"
            cy="22"
            r="19.5"
            fill="var(--surface)"
            fillOpacity="0.72"
            stroke="var(--bg)"
            strokeWidth="2"
          />

          {/* Outer chrome / anodized bezel ring */}
          <circle
            cx="22"
            cy="22"
            r="18.6"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeOpacity="0.9"
          />

          {/* Background gauge sweep track */}
          <path
            d={FULL_ARC_PATH}
            stroke="var(--border)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeOpacity="0.75"
          />

          {/* Live RPM sweep arc */}
          <path
            ref={progressArcRef}
            d={FULL_ARC_PATH}
            stroke={isInteractive ? "#ef4444" : "currentColor"}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray={ARC_CIRCUMFERENCE.toFixed(2)}
            strokeDashoffset={ARC_CIRCUMFERENCE.toFixed(2)}
          />

          {/* Redline warning zone */}
          <path
            d={REDLINE_ARC_PATH}
            stroke="#ef4444"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeOpacity={isInteractive ? "0.95" : "0.65"}
          />

          {/* Dial graduation ticks */}
          {TICKS.map((t, idx) => (
            <line
              key={idx}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={t.isRedline ? "#ef4444" : "currentColor"}
              strokeWidth={t.isMajor ? "1.35" : "0.9"}
              strokeLinecap="round"
              strokeOpacity={t.isMajor ? "0.95" : "0.65"}
            />
          ))}

          {/* Rotating tachometer needle */}
          <g
            ref={needleRef}
            style={{ transformOrigin: "22px 22px" }}
            className="will-change-transform"
          >
            {/* Counterweight tail */}
            <line
              x1="22"
              y1="25.5"
              x2="22"
              y2="22"
              stroke={isInteractive ? "#ef4444" : "var(--marker)"}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {/* Tapered needle pointer */}
            <polygon
              points="21.1,22 22,6.2 22.9,22"
              fill={isInteractive ? "#ef4444" : "var(--marker)"}
            />
          </g>
        </svg>
      </div>

      {/* Zero-lag center needle cap at exact click hotspot */}
      <div
        ref={pivotRef}
        className={`fixed top-0 left-0 rounded-full border border-bg transition-[opacity,width,height,background-color] duration-150 will-change-transform ${
          visible ? "opacity-100" : "opacity-0"
        } ${
          pressed
            ? "h-2.5 w-2.5 bg-red-500"
            : isInteractive
              ? "h-2.5 w-2.5 bg-red-500"
              : "h-2 w-2 bg-marker"
        }`}
      />
    </div>
  );
}
