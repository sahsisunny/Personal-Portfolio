import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Mail, MapPin, Rss } from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/ui/icons";
import { AnimatedBikeIcon } from "@/components/ui/animated-bike-icon";
import { ConsentSettingsTrigger } from "@/components/consent/consent-settings-trigger";
import type { FeatureFlags } from "@/lib/schema";

interface SiteFooterProps {
  name: string;
  headline?: string;
  location?: string;
  availabilityStatus?: string;
  availabilityLabel?: string;
  socials: {
    github?: string | null;
    linkedin?: string | null;
    x?: string | null;
  };
  email: string;
  features?: FeatureFlags;
}

export function SiteFooter({
  name,
  headline = "Full Stack & Systems Engineer",
  location = "India",
  availabilityStatus,
  availabilityLabel,
  socials,
  email,
  features,
}: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  const compactAvailability =
    availabilityStatus === "open-to-work"
      ? "Open to full-time roles"
      : availabilityLabel;

  const navLinks = [
    { href: "/projects", label: "Projects", show: features?.projects ?? true },
    { href: "/blog", label: "Blog", show: features?.blog ?? true },
    { href: "/#experience", label: "Experience", show: features?.experience ?? true },
    { href: "/resume", label: "Resume", show: features?.resume ?? true },
    { href: "/cover-letter", label: "Cover Letter", show: features?.coverLetter ?? true },
    { href: "/#contact", label: "Contact", show: features?.contact ?? true },
  ].filter((link) => link.show);

  return (
    <footer className="relative z-10 border-t border-border bg-surface/90 backdrop-blur-md transition-colors print:hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 sm:py-12 lg:grid-cols-12">
          {/* Column 1: Identity & Status */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <Image
                src="/icon.svg"
                alt=""
                width={28}
                height={28}
                className="rounded-md flex-shrink-0"
              />
              <span className="text-lg font-bold tracking-tight text-text group-hover:text-accent transition-colors">
                {name}
              </span>
            </Link>

            <p className="max-w-md text-sm leading-relaxed text-muted">
              {headline} building scalable web platforms with Next.js, TypeScript,
              high-performance Go backends, and AI agent orchestration.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {compactAvailability && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-success/35 bg-success/10 px-3 py-1 text-[11px] font-mono text-success leading-none whitespace-nowrap"
                  title={availabilityLabel}
                >
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                  <span>{compactAvailability}</span>
                </span>
              )}
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-2 px-3 py-1 text-[11px] font-mono text-muted leading-none whitespace-nowrap">
                <MapPin className="h-3 w-3 shrink-0 text-accent" />
                <span>{location}</span>
              </span>
            </div>
          </div>

          {/* Column 2: Quick Navigation */}
          <div className="space-y-3 lg:col-span-3">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-accent">
              Navigate
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:max-w-xs lg:max-w-none">
              {navLinks.map((link) => (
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

          {/* Column 3: Socials & Rides Realm Switch */}
          <div className="space-y-4 sm:flex sm:flex-col sm:items-end sm:text-right lg:col-span-4">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-widest text-accent">
              Connect
            </h2>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {socials.github && (
                <a
                  href={socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-2/80 px-3 py-2 text-xs font-mono text-muted hover:text-accent hover:border-accent transition-colors"
                  aria-label="GitHub Profile"
                >
                  <GithubIcon className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
              )}
              {socials.linkedin && (
                <a
                  href={socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-2/80 px-3 py-2 text-xs font-mono text-muted hover:text-accent hover:border-accent transition-colors"
                  aria-label="LinkedIn Profile"
                >
                  <LinkedinIcon className="h-3.5 w-3.5" />
                  <span>LinkedIn</span>
                </a>
              )}
              {socials.x && (
                <a
                  href={socials.x}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-2/80 px-3 py-2 text-xs font-mono text-muted hover:text-accent hover:border-accent transition-colors"
                  aria-label="X Profile"
                >
                  <TwitterIcon className="h-3.5 w-3.5" />
                  <span>X</span>
                </a>
              )}
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-2/80 px-3 py-2 text-xs font-mono text-muted hover:text-accent hover:border-accent transition-colors"
                aria-label="Send Email"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Email</span>
              </a>
            </div>

            {(features?.rides ?? true) && (
              <div className="pt-1">
                <Link
                  href="/rides"
                  className="group inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-mono font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 hover:border-amber-500/60 transition-all shadow-xs"
                >
                  <AnimatedBikeIcon className="text-amber-600 dark:text-amber-400" />
                  <span>Explore On Two Wheels</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border/70 py-5 text-xs text-muted sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono">
            <span>&copy; {currentYear} {name}</span>
            <span aria-hidden="true">•</span>
            <span>Built with Next.js &amp; Tailwind CSS</span>
            {(features?.blog ?? true) && (
              <>
                <span aria-hidden="true">•</span>
                <a
                  href="/rss.xml"
                  className="inline-flex items-center gap-1 hover:text-accent transition-colors"
                >
                  <Rss className="h-3 w-3" />
                  <span>RSS</span>
                </a>
              </>
            )}
          </div>

          <ConsentSettingsTrigger />
        </div>
      </div>
    </footer>
  );
}
