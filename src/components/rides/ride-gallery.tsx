"use client";

import * as React from "react";
import { X, ChevronLeft, ChevronRight, Camera, ArrowUpRight } from "lucide-react";
import { playHudTick } from "@/components/rides/ride-audio";
import { cn } from "@/lib/utils";

interface GalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

interface RideGalleryProps {
  items: GalleryItem[];
}

export function RideGallery({ items }: RideGalleryProps) {
  const [selectedIndex, setSelectedIndex] = React.useState<number | null>(null);

  const displayItems =
    items.length > 0
      ? items
      : [
          {
            src: "/images/rides/ladakh/pass.jpg",
            alt: "Riding across the Himalayan high pass",
            caption: "Climbing through early morning mist above 4,000 meters.",
          },
          {
            src: "/images/rides/ladakh/camp.jpg",
            alt: "Cold start at camp",
            caption: "Sub-zero morning prep at Sarchu campsite.",
          },
          {
            src: "/images/rides/ladakh/valley.jpg",
            alt: "Wide expanse of the valley",
            caption: "Vast windswept plains of More Plains.",
          },
          {
            src: "/images/rides/ladakh/bike.jpg",
            alt: "Motorcycle loaded for long haul",
            caption: "Fully loaded solo touring setup on the gravel tracks.",
          },
        ];

  const handleKeyDown = React.useCallback(
    (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) => (prev! > 0 ? prev! - 1 : displayItems.length - 1));
      }
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) => (prev! < displayItems.length - 1 ? prev! + 1 : 0));
      }
    },
    [selectedIndex, displayItems.length]
  );

  React.useEffect(() => {
    if (selectedIndex !== null) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedIndex, handleKeyDown]);

  return (
    <div>
      {/* Asymmetric Editorial Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-border">
        {displayItems.map((item, index) => (
          <button
            key={index}
            type="button"
            onClick={() => {
              playHudTick(true);
              setSelectedIndex(index);
            }}
            className={cn(
              "group relative border-r border-b border-border bg-surface text-left cursor-pointer overflow-hidden transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
              index === 0 ? "sm:col-span-2 sm:row-span-2 aspect-[4/3] sm:aspect-auto min-h-[260px]" : "aspect-[4/3]"
            )}
          >
            <div className="absolute inset-0 flex flex-col justify-between p-5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                <span className="text-accent">
                  IMG · {String(index + 1).padStart(2, "0")}
                </span>
                <ArrowUpRight className="w-4 h-4 text-muted group-hover:text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>

              <div className="space-y-1.5">
                <Camera className="w-4 h-4 text-accent-2" />
                <p className={cn("font-display uppercase font-bold text-text leading-tight", index === 0 ? "text-3xl" : "text-xl")}>
                  {item.alt}
                </p>
                {item.caption && (
                  <p className="text-xs text-muted line-clamp-2">{item.caption}</p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Full-Bleed Darkroom Lightbox */}
      {selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#05080B]/95 p-6 sm:p-10 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-white/70">
            <span>
              Plate {String(selectedIndex + 1).padStart(2, "0")} /{" "}
              {String(displayItems.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close Lightbox"
              className="border border-white/20 p-2 text-white hover:border-[#F5B700] hover:text-[#F5B700] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto max-w-3xl w-full border border-white/15 bg-[#0B1016] p-10 sm:p-16 text-center space-y-4"
          >
            <Camera className="w-10 h-10 text-[#F5B700] mx-auto" />
            <h4 className="font-display text-3xl sm:text-5xl uppercase font-bold text-white">
              {displayItems[selectedIndex].alt}
            </h4>
            {displayItems[selectedIndex].caption && (
              <p className="text-sm sm:text-base text-white/70 max-w-xl mx-auto">
                {displayItems[selectedIndex].caption}
              </p>
            )}
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={() => {
                playHudTick(false);
                setSelectedIndex((prev) => (prev! > 0 ? prev! - 1 : displayItems.length - 1));
              }}
              className="ride-btn-hud inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:border-[#F5B700] hover:text-[#F5B700] cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playHudTick(true);
                setSelectedIndex((prev) => (prev! < displayItems.length - 1 ? prev! + 1 : 0));
              }}
              className="ride-btn-hud inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:border-[#F5B700] hover:text-[#F5B700] cursor-pointer"
              aria-label="Next photo"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
