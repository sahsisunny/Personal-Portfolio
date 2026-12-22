"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const SCRAMBLE_GLYPHS = "01/_<>[]#+-=";

interface ScrambleTextProps {
  text: string;
  className?: string;
  durationMs?: number;
  replayOnHover?: boolean;
}

/**
 * Subtle left-to-right telemetry decode reveal for display/role text.
 * SSR-safe (renders exact text initially with zero hydration mismatch),
 * keeps an sr-only clean copy so screen readers never hear scramble glyphs,
 * and disables itself completely under prefers-reduced-motion.
 */
export function ScrambleText({
  text,
  className,
  durationMs = 720,
  replayOnHover = true,
}: ScrambleTextProps) {
  const [displayText, setDisplayText] = React.useState(text);
  const rafRef = React.useRef<number | null>(null);
  const isPlayingRef = React.useRef(false);

  const runDecode = React.useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayText(text);
      return;
    }
    if (isPlayingRef.current) return;

    isPlayingRef.current = true;
    const start = performance.now();
    let lastTick = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);

      if (progress >= 1) {
        setDisplayText(text);
        isPlayingRef.current = false;
        rafRef.current = null;
        return;
      }

      // Throttle glyph churn (~38ms) to keep decode calm and legible
      if (now - lastTick >= 38) {
        lastTick = now;
        const resolvedCount = Math.floor(progress * text.length);
        let next = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch === " " || i < resolvedCount) {
            next += ch;
          } else {
            next += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
          }
        }
        setDisplayText(next);
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [text, durationMs]);

  React.useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const timer = window.setTimeout(runDecode, 120);

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        isPlayingRef.current = false;
        setDisplayText(text);
      }
    };

    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.clearTimeout(timer);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      isPlayingRef.current = false;
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [runDecode, text]);

  return (
    <span
      className={cn("inline-block", className)}
      onPointerEnter={replayOnHover ? runDecode : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{displayText}</span>
    </span>
  );
}
