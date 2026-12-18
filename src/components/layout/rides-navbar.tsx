"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatedBikeIcon } from "@/components/ui/animated-bike-icon";
import { AnimatedDevIcon } from "@/components/ui/animated-dev-icon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/rides", label: "Expeditions", exact: true },
  { href: "/rides/bike", label: "The Bike" },
  { href: "/rides/gear", label: "Gear & Loadout" },
  { href: "/rides/checklist", label: "Checklist" },
];

export function RidesNavbar() {
  const pathname = usePathname();

  const isLinkActive = (href: string, exact?: boolean) => {
    if (exact) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-surface/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] px-4 sm:px-6 lg:px-8 gap-4">
        {/* Left: Rides Brand */}
        <Link
          href="/rides"
          className="group flex items-center gap-2.5 justify-self-start rounded-lg p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <AnimatedBikeIcon className="w-[22px] h-[16px] text-accent flex-shrink-0" />
          <span className="font-display text-xl sm:text-2xl tracking-wider text-text font-bold whitespace-nowrap">
            ON TWO WHEELS
          </span>
        </Link>

        {/* Center: Rides Navigation */}
        <nav
          className="hidden md:flex items-center justify-center gap-1.5 text-xs font-mono uppercase tracking-wider justify-self-center"
          aria-label="Rides navigation"
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "px-3 py-1.5 rounded-lg transition-all whitespace-nowrap",
                  active
                    ? "bg-accent/15 text-accent font-bold border border-accent/30 shadow-xs"
                    : "text-muted hover:text-text hover:bg-surface-2"
                )}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Back to Dev Portfolio + Theme Toggle */}
        <div className="flex items-center gap-2 justify-self-end">
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-2/60 px-3 py-1.5 text-xs font-semibold text-text hover:text-accent hover:border-accent/60 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent whitespace-nowrap"
            title="Switch to Developer Portfolio"
          >
            <AnimatedDevIcon className="text-accent flex-shrink-0" />
            <span className="hidden sm:inline">Dev Portfolio</span>
            <span className="sm:hidden">Dev</span>
          </Link>

          <ThemeToggle className="flex-shrink-0" />
        </div>
      </div>

      {/* Mobile Horizontal Sub-Navigation Scroll Strip */}
      <div className="md:hidden border-t border-border/60 bg-surface/95 px-4 py-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-2 min-w-max">
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-mono uppercase tracking-wider transition-all",
                  active
                    ? "bg-accent text-accent-contrast font-bold shadow-xs"
                    : "border border-border/80 bg-surface text-muted hover:text-text"
                )}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
