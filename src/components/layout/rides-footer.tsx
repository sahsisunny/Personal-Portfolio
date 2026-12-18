import Link from "next/link";
import { ArrowLeft, Compass, MapPin } from "lucide-react";
import { InstagramIcon, YoutubeIcon, TwitterIcon } from "@/components/ui/icons";
import { AnimatedBikeIcon } from "@/components/ui/animated-bike-icon";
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
  { href: "/rides", label: "Expeditions" },
  { href: "/rides/bike", label: "The Bike" },
  { href: "/rides/gear", label: "Gear & Loadout" },
  { href: "/rides/checklist", label: "Ride Checklist" },
];

export function RidesFooter({ socials, stats, bikeName }: RidesFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative z-10 border-t border-border bg-surface/90 backdrop-blur-md transition-colors">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 sm:py-12 lg:grid-cols-12">
          {/* Column 1: Brand, Rig & Telemetry */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-5">
            <Link href="/rides" className="group inline-flex items-center gap-2.5">
              <Compass className="h-5 w-5 text-accent transition-transform duration-300 group-hover:rotate-45" />
              <span className="font-display text-2xl font-bold tracking-wider text-text">
                ON TWO WHEELS
              </span>
              <AnimatedBikeIcon className="text-accent" />
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-muted">
              Solo motorcycle touring across India
              {bikeName ? ` on a ${bikeName}` : ""} — documenting mountain passes,
              coastal highways, and field logs from the road.
            </p>

            {/* Real Ride Metrics */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {stats?.totalDistanceKm && (
                <span className="rounded-md border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-mono text-text">
                  <strong className="text-accent">
                    {stats.totalDistanceKm.toLocaleString()}+
                  </strong>{" "}
                  km
                </span>
              )}
              {stats?.statesCrossed && (
                <span className="rounded-md border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-mono text-text">
                  <strong className="text-accent">{stats.statesCrossed}</strong>{" "}
                  States
                </span>
              )}
              {stats?.highestPointMeters && (
                <span className="rounded-md border border-border bg-surface-2 px-2.5 py-1 text-[11px] font-mono text-text">
                  <strong className="text-accent">
                    {stats.highestPointMeters.toLocaleString()} m
                  </strong>{" "}
                  Peak
                </span>
              )}
            </div>
          </div>

          {/* Column 2: Rides Navigation */}
          <div className="space-y-3 lg:col-span-3">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-accent">
              Explore
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted hover:text-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Dispatches & Portfolio Switch */}
          <div className="space-y-4 sm:flex sm:flex-col sm:items-end sm:text-right lg:col-span-4">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-accent">
              Dispatches
            </h2>

            <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
              {socials.instagram && (
                <a
                  href={socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2/80 px-3 py-2 text-xs font-mono text-muted hover:text-accent hover:border-accent transition-colors"
                  aria-label="Instagram (@SunnyCodeRides)"
                >
                  <InstagramIcon className="h-3.5 w-3.5" />
                  <span>Instagram</span>
                </a>
              )}
              {socials.x && (
                <a
                  href={socials.x}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2/80 px-3 py-2 text-xs font-mono text-muted hover:text-accent hover:border-accent transition-colors"
                  aria-label="X / Twitter (@SunnyCodeRides)"
                >
                  <TwitterIcon className="h-3.5 w-3.5" />
                  <span>X</span>
                </a>
              )}
              {socials.youtube && (
                <a
                  href={socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2/80 px-3 py-2 text-xs font-mono text-muted hover:text-accent hover:border-accent transition-colors"
                  aria-label="YouTube (@SunnyCodeRides)"
                >
                  <YoutubeIcon className="h-3.5 w-3.5" />
                  <span>YouTube</span>
                </a>
              )}
            </div>

            <div className="pt-1">
              <Link
                href="/"
                className="group inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-xs font-mono font-medium text-text hover:text-accent hover:border-accent transition-colors shadow-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                <span>Back to Developer Portfolio</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/70 py-5 text-xs text-muted sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-mono">
            <span>&copy; {currentYear} Sunny Sahsi</span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-accent" />
              <span>Basecamp: Patna, Bihar</span>
            </span>
          </div>

          <ConsentSettingsTrigger />
        </div>
      </div>
    </footer>
  );
}
