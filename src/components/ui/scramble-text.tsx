"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

// Earlier telemetry glyph set, rendered in an out-of-flow overlay to prevent layout shift
const SCRAMBLE_GLYPHS = "01/_<>[]#+-=";

interface ScrambleTextProps {
  text: string;
  className?: string;
  durationMs?: number;
  replayOnHover?: boolean;
}

/**
 * Zero-CLS left-to-right telemetry decode reveal for display/role text.
 * - Keeps the real text in normal flow (invisible while decoding) so sibling
 *   elements and surrounding headlines never shift by even 1px.
 * - Renders scrambled glyphs strictly inside an out-of-flow absolute overlay.
 * - Preserves an sr-only clean copy and disables completely under prefers-reduced-motion.
 */
export function ScrambleText({
  text,
  className,
  durationMs = 720,
  replayOnHover = true,
}: ScrambleTextProps) {
  const [displayText, setDisplayText] = React.useState(text);
  const [isScrambling, setIsScrambling] = React.useState(false);
  const rafRef = React.useRef<number | null>(null);
  const isPlayingRef = React.useRef(false);

  const runDecode = React.useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayText(text);
      setIsScrambling(false);
      return;
    }
    if (isPlayingRef.current) return;

    isPlayingRef.current = true;
    setIsScrambling(true);
    const start = performance.now();
    let lastTick = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);

      if (progress >= 1) {
        setDisplayText(text);
        setIsScrambling(false);
        isPlayingRef.current = false;
        rafRef.current = null;
        return;
      }

      if (now - lastTick >= 38) {
        lastTick = now;
        const resolvedCount = Math.floor(progress * text.length);
        let next = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (
            ch === " " ||
            ch === "\u201C" ||
            ch === "\u201D" ||
            ch === "\u2018" ||
            ch === "\u2019" ||
            i < resolvedCount
          ) {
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
        setIsScrambling(false);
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
      className={cn("relative inline-block align-baseline", className)}
      onPointerEnter={replayOnHover ? runDecode : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={isScrambling ? "invisible" : undefined}>
        {text}
      </span>
      {isScrambling && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 select-none"
        >
          {displayText}
        </span>
      )}
    </span>
  );
}
