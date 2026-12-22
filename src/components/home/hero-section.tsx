"use client";

import * as React from "react";
import { FileText, Mail, MapPin } from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/ui/icons";
import { MagneticWrapper } from "@/components/ui/magnetic-wrapper";
import { ScrambleText } from "@/components/ui/scramble-text";
import type { Person, Socials, FeatureFlags } from "@/lib/schema";

interface HeroSectionProps {
  person: Person;
  socials: Socials;
  features?: FeatureFlags;
}

export function HeroSection({ person, socials, features }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden pt-14 pb-16 md:pt-24 md:pb-28">
      {/* Subtle background */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% -10%, rgba(46,124,134,0.08) 0%, transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Clear Role / Availability Goal */}
        <div className="flex items-center gap-2 mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-1.5 text-xs font-medium text-text shadow-xs">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>{person.availability.label}</span>
          </div>
        </div>

        {/* Name + Role */}
        <div className="space-y-3 mb-6">
          <h1
            className="font-display text-6xl sm:text-8xl lg:text-[9rem] text-text leading-[0.92] tracking-tight"
            style={{ fontFamily: "var(--font-barlow-condensed)" }}
          >
            {person.name}
          </h1>
          <p className="text-xl sm:text-2xl text-muted font-medium max-w-xl">
            <ScrambleText text={person.headline} />
          </p>
        </div>

        {/* Tagline */}
        <p className="text-base sm:text-lg text-muted max-w-xl leading-relaxed mb-5">
          {person.tagline}
        </p>

        {/* Location & Work Mode */}
        <div className="flex items-center gap-1.5 text-sm text-muted mb-8">
          <MapPin className="w-4 h-4 text-accent flex-shrink-0" />
          <span>
            {person.location} · {person.workMode}
          </span>
        </div>

        {/* Single Primary Action */}
        <div className="mb-8">
          <MagneticWrapper>
            {(features?.resume ?? true) ? (
              <a
                href="/resume.pdf"
                download="Sunny_Sahsi_Resume.pdf"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-sm hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <FileText className="w-4 h-4" />
                Download Resume
              </a>
            ) : (
              <a
                href={`mailto:${person.email}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-sm hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Mail className="w-4 h-4" />
                Email Sunny
              </a>
            )}
          </MagneticWrapper>
        </div>

        {/* Direct Links (Email, GitHub, LinkedIn, X) */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm font-mono text-muted">
          {person.email && (
            <a
              href={`mailto:${person.email}`}
              className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>{person.email}</span>
            </a>
          )}
          {socials.github && (
            <a
              href={socials.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
              aria-label="GitHub profile"
            >
              <GithubIcon className="w-4 h-4" />
              <span>GitHub</span>
            </a>
          )}
          {socials.linkedin && (
            <a
              href={socials.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
              aria-label="LinkedIn profile"
            >
              <LinkedinIcon className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>
          )}
          {socials.x && (
            <a
              href={socials.x}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-accent transition-colors"
              aria-label="X (Twitter) profile"
            >
              <TwitterIcon className="w-4 h-4" />
              <span>X</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
