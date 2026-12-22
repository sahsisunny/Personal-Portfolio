import type { Person, StatItem } from "@/lib/schema";
import { Sparkles } from "lucide-react";

interface AboutSectionProps {
  person: Person;
  stats?: StatItem[];
}

export function AboutSection({}: AboutSectionProps) {
  return (
    <section id="about" className="py-16 md:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <div className="section-header-depth space-y-6">
            <h2 className="section-header-title text-3xl font-bold tracking-tight text-text sm:text-4xl leading-tight">
              About
            </h2>

            <p className="section-header-sub text-base sm:text-lg text-muted leading-relaxed font-sans">
              I started shipping web software while completing my BCA at Patna University, earned org membership in Real Dev Squad through peer-reviewed open source work, and joined Fountane in August 2024—advancing from Junior to Associate Full Stack Developer in October 2026. Outside work, I ride solo across India on a Royal Enfield Meteor 350 and document routes, gear, and engineering notes here.
            </p>
          </div>

          {/* Current Focus Highlight Pill */}
          <div className="p-3.5 rounded-xl border border-accent/30 bg-accent/5 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-text font-mono leading-relaxed">
              <strong className="text-accent font-bold">Focus:</strong> Zero-trust AI agent
              orchestration across ~300+ allowlisted read tools (staging-validated) with caller-scoped RBAC.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
