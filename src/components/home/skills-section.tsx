import * as React from "react";
import type { Skills } from "@/lib/schema";

interface SkillsSectionProps {
  skills: Skills;
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  return (
    <section id="skills" className="py-16 md:py-24 bg-surface-2/20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="section-header-depth space-y-3 mb-12">
          <h2 className="section-header-title text-3xl font-bold tracking-tight text-text sm:text-4xl">
            Skills &amp; Technologies
          </h2>

          <p className="section-header-sub max-w-2xl text-muted text-base leading-relaxed">
            Production stack at work, shipped project technologies, and daily tooling.
          </p>
        </div>

        {/* Simple Multi-Column List */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.groups.map((group) => (
            <div
              key={group.id}
              className="rounded-2xl border border-border/80 bg-surface p-5 shadow-xs space-y-3"
            >
              <div className="border-b border-border/60 pb-2.5">
                <h3 className="font-mono text-xs uppercase tracking-wider font-bold text-accent">
                  {group.label}
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item, idx) => (
                  <span
                    key={idx}
                    className="rounded-md bg-surface-2/80 border border-border/60 px-2.5 py-1 text-xs font-medium text-text"
                  >
                    {item.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}