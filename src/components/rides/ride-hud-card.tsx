"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface RideSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * Clean architectural carbon panel for the redesigned /rides realm.
 * Replaces repetitive corner-bracket card boxes with razor hairlines and
 * a whisper-soft pointer-tracking ambient glow.
 */
export function RideHudCard({
  children,
  className,
  spotlightColor = "rgba(245, 183, 0, 0.08)",
  ...props
}: RideSurfaceProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = React.useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--hud-x", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--hud-y", `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerMove={handlePointerMove}
      className={cn(
        "ride-surface-panel group/panel relative border border-border bg-surface/85 backdrop-blur-sm transition-[border-color,background-color] duration-300 hover:border-accent/55",
        className
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-0"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(360px circle at var(--hud-x, 50%) var(--hud-y, 50%), ${spotlightColor}, transparent 68%)`,
        }}
      />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
}
