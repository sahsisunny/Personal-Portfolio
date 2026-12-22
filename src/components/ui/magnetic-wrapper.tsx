"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface MagneticWrapperProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  maxOffset?: number;
}

/**
 * Gently pulls its child toward the pointer on fine-pointer devices,
 * springing cleanly back to rest on leave/blur.
 * Compositor-only transform, ignores touch, respects prefers-reduced-motion,
 * and leaves child focus/semantics untouched.
 */
export function MagneticWrapper({
  children,
  className,
  strength = 0.28,
  maxOffset = 8,
}: MagneticWrapperProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isHovered = false;

    const reset = () => {
      isHovered = false;
      el.style.transition = "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)";
      el.style.transform = "translate3d(0px, 0px, 0px)";
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || motionQuery.matches) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-maxOffset, Math.min(maxOffset, (e.clientX - cx) * strength));
      const dy = Math.max(-maxOffset, Math.min(maxOffset, (e.clientY - cy) * strength));

      if (!isHovered) {
        isHovered = true;
        el.style.transition = "transform 160ms cubic-bezier(0.22, 1, 0.36, 1)";
      } else {
        el.style.transition = "transform 80ms linear";
      }
      el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0px)`;
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) reset();
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", reset, { passive: true });
    window.addEventListener("blur", reset, { passive: true });
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, [strength, maxOffset]);

  return (
    <div ref={ref} className={cn("inline-block will-change-transform", className)}>
      {children}
    </div>
  );
}
