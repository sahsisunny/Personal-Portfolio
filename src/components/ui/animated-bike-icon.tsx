import * as React from "react";
import { cn } from "@/lib/utils";

interface AnimatedBikeIconProps {
  className?: string;
}

/**
 * Animated side-profile motorcycle icon for the Rides link.
 * Respects global prefers-reduced-motion rules.
 */
export function AnimatedBikeIcon({ className }: AnimatedBikeIconProps) {
  return (
    <svg
      viewBox="0 0 28 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("w-[18px] h-[14px] overflow-visible", className)}
      aria-hidden="true"
    >
      {/* Subtle speed trail */}
      <g className="bike-trail-anim" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <line x1="0.5" y1="9" x2="3.5" y2="9" />
        <line x1="1.5" y1="12" x2="4" y2="12" />
      </g>

      {/* Rear Wheel */}
      <g style={{ transformOrigin: "7.5px 14.5px" }} className="bike-wheel-anim">
        <circle cx="7.5" cy="14.5" r="3.6" stroke="currentColor" strokeWidth="1.6" />
        <line x1="7.5" y1="11.2" x2="7.5" y2="17.8" stroke="currentColor" strokeWidth="1" opacity="0.65" />
        <line x1="4.2" y1="14.5" x2="10.8" y2="14.5" stroke="currentColor" strokeWidth="1" opacity="0.65" />
      </g>

      {/* Front Wheel */}
      <g style={{ transformOrigin: "21.5px 14.5px" }} className="bike-wheel-anim">
        <circle cx="21.5" cy="14.5" r="3.6" stroke="currentColor" strokeWidth="1.6" />
        <line x1="21.5" y1="11.2" x2="21.5" y2="17.8" stroke="currentColor" strokeWidth="1" opacity="0.65" />
        <line x1="18.2" y1="14.5" x2="24.8" y2="14.5" stroke="currentColor" strokeWidth="1" opacity="0.65" />
      </g>

      {/* Motorcycle Chassis & Handlebars */}
      <g className="bike-body-anim" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {/* Swingarm + Frame + Tank */}
        <path d="M7.5 14.5L11.5 14.5L15.2 9.2H18.5" />
        <path d="M9.5 10.2C11 9.2 13.5 9.2 15.2 9.2" />
        {/* Seat */}
        <path d="M6.8 10.2H11" strokeWidth="1.8" />
        {/* Front Fork & Handlebar */}
        <path d="M21.5 14.5L18.2 6.8H16.3" />
        {/* Headlight */}
        <circle cx="20.4" cy="7.6" r="1" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}
