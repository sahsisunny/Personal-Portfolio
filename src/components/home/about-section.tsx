import type { Person, StatItem } from "@/lib/schema";
import { Sparkles } from "lucide-react";

interface AboutSectionProps {
  person: Person;
  stats?: StatItem[];
}

export function AboutSection({ person }: AboutSectionProps) {
  return (
    <section id="about" className="py-16 md:py-24 border-b border-border">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          <h2 className="text-3xl font-bold tracking-tight text-text sm:text-4xl leading-tight">
            About
          </h2>

          <p className="text-base sm:text-lg text-muted leading-relaxed font-sans">
            {person.shortBio}
          </p>

          {/* Current Focus Highlight Pill */}
          <div className="p-3.5 rounded-xl border border-accent/30 bg-accent/5 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-text font-mono leading-relaxed">
              <strong className="text-accent font-bold">Focus:</strong> Zero-trust AI agent
              orchestration across 600+ microservice endpoints with caller-scoped RBAC.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
