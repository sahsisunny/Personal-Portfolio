"use client";

import * as React from "react";
import { Play } from "lucide-react";
import { playHudTick } from "@/components/rides/ride-audio";

interface YoutubeFacadeProps {
  id: string;
  title: string;
}

export function YoutubeFacade({ id, title }: YoutubeFacadeProps) {
  const [isPlaying, setIsPlaying] = React.useState(false);

  if (isPlaying) {
    return (
      <div className="relative aspect-video w-full overflow-hidden border border-border bg-[#05080B]">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        playHudTick(true);
        setIsPlaying(true);
      }}
      aria-label={`Play video: ${title}`}
      className="group relative aspect-video w-full border border-border bg-[#0B1016] text-left cursor-pointer overflow-hidden transition-colors hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* Subtle diagonal gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-tr from-[#05080B] via-[#0B1016]/85 to-transparent"
      />

      {/* Center chamfered shutter play button */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span
            aria-hidden="true"
            className="ride-play-pulse pointer-events-none absolute inset-0 border border-[#F5B700] rides-chamfer-sm"
          />
          <div className="relative flex h-16 w-16 items-center justify-center bg-[#F5B700] text-[#05080B] rides-chamfer-sm transition-transform group-hover:scale-110">
            <Play className="w-6 h-6 fill-current ml-0.5" />
          </div>
        </div>
      </div>

      {/* Bottom caption bar */}
      <div className="absolute inset-x-0 bottom-0 border-t border-white/10 bg-[#05080B]/70 backdrop-blur-sm px-5 py-3.5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#6CE5E8] block">
            Helmet Cam Reel
          </span>
          <h4 className="font-display text-lg sm:text-xl uppercase font-bold text-white truncate">
            {title}
          </h4>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5B700] flex-shrink-0">
          Play →
        </span>
      </div>
    </button>
  );
}
