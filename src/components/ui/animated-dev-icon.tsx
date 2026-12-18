import * as React from "react";
import { cn } from "@/lib/utils";

interface AnimatedDevIconProps {
  className?: string;
}

/**
 * Animated terminal/code icon for linking back to the developer portfolio.
 * Respects global prefers-reduced-motion rules.
 */
export function AnimatedDevIcon({ className }: AnimatedDevIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-4 h-4 overflow-visible", className)}
      aria-hidden="true"
    >
      {/* Terminal Frame */}
      <rect
        x="2.5"
        y="4"
        width="19"
        height="16"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      {/* Prompt Chevron */}
      <path
        d="M7 9.5L10.2 12L7 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="dev-chevron-anim"
      />
      {/* Blinking Cursor */}
      <line
        x1="12.5"
        y1="14.5"
        x2="16.8"
        y2="14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="dev-cursor-anim"
      />
    </svg>
  );
}
