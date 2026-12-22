"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { AnimatedBikeIcon } from "@/components/ui/animated-bike-icon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/rides", label: "Index", index: "01", exact: true },
  { href: "/rides/bike", label: "Machine", index: "02" },
  { href: "/rides/gear", label: "Loadout", index: "03" },
  { href: "/rides/checklist", label: "Checklist", index: "04" },
];

export function RidesNavbar() {
  const pathname = usePathname();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-bg/85 backdrop-blur-xl transition-colors">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
        {/* Left: Crisp brand lockup + route code */}
        <Link
          href="/rides"
          className="group flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent pr-2"
        >
          <span className="flex h-7 w-7 items-center justify-center bg-accent text-accent-contrast rides-chamfer-sm transition-transform group-hover:scale-105">
            <AnimatedBikeIcon className="w-[18px] h-[13px]" />
          </span>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.1em] text-text whitespace-nowrap">
              On Two Wheels
            </span>
            <span className="hidden xl:inline font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
              PAT · IXL · RMD
            </span>
          </div>
        </Link>

        {/* Center: Razor-underline index navigation (desktop) */}
        <nav
          aria-label="Rides navigation"
          className="hidden md:flex items-center h-full gap-6 lg:gap-8"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex h-full items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors whitespace-nowrap",
                  active ? "text-accent font-bold" : "text-muted hover:text-text"
                )}
              >
                <span className={cn("text-[9px]", active ? "text-accent" : "text-muted/60")}>
                  {link.index}
                </span>
                <span>{link.label}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[2px] bg-accent transition-transform duration-300 origin-left",
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-60"
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Dev realm switch + theme toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/"
            className="ride-btn-hud group inline-flex items-center gap-1.5 border border-border bg-surface/60 px-3 py-1.5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-text hover:border-accent hover:text-accent rides-chamfer-sm whitespace-nowrap"
            title="Switch to Developer Portfolio"
          >
            <span>Dev</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>

          <ThemeToggle className="flex-shrink-0" />
        </div>
      </div>

      {/* Mobile horizontal razor-tab bar */}
      <nav
        aria-label="Rides navigation mobile"
        className="md:hidden border-t border-border/60 bg-bg/95 px-4 overflow-x-auto no-scrollbar"
      >
        <div className="flex items-center gap-5 min-w-max h-10">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex h-full items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] whitespace-nowrap",
                  active ? "text-accent font-bold" : "text-muted"
                )}
              >
                <span className="opacity-60">{link.index}</span>
                <span>{link.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-accent"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
