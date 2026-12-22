import Link from "next/link";
import { ArrowLeft, ArrowUpRight, MapPin } from "lucide-react";
import { InstagramIcon, YoutubeIcon, TwitterIcon } from "@/components/ui/icons";
import { ConsentSettingsTrigger } from "@/components/consent/consent-settings-trigger";

interface RidesFooterProps {
  socials: {
    instagram?: string | null;
    x?: string | null;
    youtube?: string | null;
  };
  stats?: {
    totalDistanceKm?: number | null;
    statesCrossed?: number | null;
    highestPointMeters?: number | null;
  };
  bikeName?: string;
}

const EXPLORE_LINKS = [
  { href: "/rides", label: "Index", index: "01" },
  { href: "/rides/bike", label: "The Machine", index: "02" },
  { href: "/rides/gear", label: "Gear & Loadout", index: "03" },
  { href: "/rides/checklist", label: "Ride Checklist", index: "04" },
];

export function RidesFooter({ socials, stats, bikeName }: RidesFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-border bg-surface/60 backdrop-blur-md overflow-hidden">
      {/* Top telemetry ticker bar */}
      <div className="border-b border-border/80 bg-bg/60">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted">
            {stats?.totalDistanceKm && (
              <span>
                <strong className="text-accent tabular-nums">
                  {stats.totalDistanceKm.toLocaleString()}+ KM
                </strong>{" "}
                Logged
              </span>
            )}
            {stats?.statesCrossed && (
              <span>
                <strong className="text-accent-2 tabular-nums">
                  {stats.statesCrossed}
                </strong>{" "}
                States Crossed
              </span>
            )}
            {stats?.highestPointMeters && (
              <span>
                <strong className="text-text tabular-nums">
                  {stats.highestPointMeters.toLocaleString()} M
                </strong>{" "}
                Max Altitude
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 text-muted">
            <MapPin className="w-3.5 h-3.5 text-accent" />
            <span>Basecamp: 25.5941° N, 85.1376° E</span>
          </span>
        </div>
      </div>

      {/* Main editorial footer grid */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Left Manifesto */}
          <div className="md:col-span-5 space-y-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-accent">
              Solo Motorcycle Touring · India
            </p>
            <p className="font-display text-4xl sm:text-5xl font-bold uppercase tracking-[0.04em] leading-[0.94] text-text">
              On Two Wheels
            </p>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Long-distance dispatches, GPS tracks, and mechanical notes
              {bikeName ? ` riding a ${bikeName}` : ""} across high Himalayan
              passes and southern coastal highways.
            </p>
            <Link
              href="/"
              className="ride-btn-hud group inline-flex items-center gap-2 border border-border bg-bg px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-text hover:border-accent hover:text-accent rides-chamfer-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              <span>Return to Engineering Portfolio</span>
            </Link>
          </div>

          {/* Center Navigation Ledger */}
          <div className="md:col-span-3 space-y-4">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
              Navigation
            </h2>
            <ul className="divide-y divide-border/70 border-y border-border/70">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex items-center justify-between py-2.5 text-sm font-medium text-text hover:text-accent transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-muted group-hover:text-accent">
                        {link.index}
                      </span>
                      <span>{link.label}</span>
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-muted group-hover:text-accent transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Dispatches */}
          <div className="md:col-span-4 space-y-4">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted">
              Field Dispatches
            </h2>
            <div className="divide-y divide-border/70 border-y border-border/70">
              {socials.instagram && (
                <a
                  href={socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between py-2.5 text-sm text-muted hover:text-accent transition-colors"
                  aria-label="Instagram (@SunnyCodeRides)"
                >
                  <span className="flex items-center gap-3">
                    <InstagramIcon className="w-4 h-4" />
                    <span className="font-mono text-xs uppercase tracking-wider">Instagram</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {socials.x && (
                <a
                  href={socials.x}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between py-2.5 text-sm text-muted hover:text-accent transition-colors"
                  aria-label="X / Twitter (@SunnyCodeRides)"
                >
                  <span className="flex items-center gap-3">
                    <TwitterIcon className="w-4 h-4" />
                    <span className="font-mono text-xs uppercase tracking-wider">X / Twitter</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
              {socials.youtube && (
                <a
                  href={socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between py-2.5 text-sm text-muted hover:text-accent transition-colors"
                  aria-label="YouTube (@SunnyCodeRides)"
                >
                  <span className="flex items-center gap-3">
                    <YoutubeIcon className="w-4 h-4" />
                    <span className="font-mono text-xs uppercase tracking-wider">YouTube</span>
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-border/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-muted">
          <span>&copy; {currentYear} Sunny Sahsi · Patna, Bihar, India</span>
          <ConsentSettingsTrigger />
        </div>
      </div>

      {/* Oversized architectural ghost watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden px-4 -mb-6 sm:-mb-10"
      >
        <p className="font-display text-[17vw] leading-[0.82] font-bold uppercase tracking-[0.02em] text-text/[0.03] whitespace-nowrap text-center">
          ON TWO WHEELS
        </p>
      </div>
    </footer>
  );
}
