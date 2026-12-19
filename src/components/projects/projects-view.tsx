"use client";

import * as React from "react";
import { FolderGit2 } from "lucide-react";
import { ProjectCard } from "@/components/projects/project-card";
import { useConsent } from "@/components/consent/consent-provider";
import { PREF_KEYS, getPreference, setPreference } from "@/lib/consent";
import type { Project } from "@/lib/schema";

interface ProjectsViewProps {
  initialProjects: Project[];
}

const STATUS_OPTIONS = ["All", "completed", "in-progress", "work-in-progress"];

export function ProjectsView({ initialProjects }: ProjectsViewProps) {
  const { hydrated, consent } = useConsent();
  const [override, setOverride] = React.useState<{
    tech: string;
    status: string;
  } | null>(null);

  const allTechs = React.useMemo(() => {
    const set = new Set<string>();
    initialProjects.forEach((p) => p.tech.forEach((t) => set.add(t)));
    return ["All", ...Array.from(set)];
  }, [initialProjects]);

  const statuses = STATUS_OPTIONS;

  const saved = React.useMemo(() => {
    if (!hydrated || !consent?.preferences) return null;
    return getPreference<{ tech: string; status: string }>(
      PREF_KEYS.projectsFilter,
      { tech: "All", status: "All" }
    );
  }, [hydrated, consent?.preferences]);

  const selectedTech =
    override?.tech ??
    (saved && allTechs.includes(saved.tech) ? saved.tech : "All");
  const selectedStatus =
    override?.status ??
    (saved && STATUS_OPTIONS.includes(saved.status) ? saved.status : "All");

  const updateFilters = (nextTech: string, nextStatus: string) => {
    setOverride({ tech: nextTech, status: nextStatus });
    if (consent?.preferences) {
      setPreference(PREF_KEYS.projectsFilter, {
        tech: nextTech,
        status: nextStatus,
      });
    }
  };

  const filteredProjects = initialProjects
    .filter((project) => {
      const matchesTech =
        selectedTech === "All" || project.tech.includes(selectedTech);

      const matchesStatus =
        selectedStatus === "All" || project.status === selectedStatus;

      return matchesTech && matchesStatus;
    })
    .sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });

  return (
    <div className="space-y-8">
      {/* Status filter pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-mono text-muted mr-1">Status:</span>
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => updateFilters(selectedTech, status)}
            className={`px-2.5 py-1 text-xs font-mono rounded-full border transition-colors ${
              selectedStatus === status
                ? "bg-accent text-accent-contrast border-accent font-semibold"
                : "bg-surface text-muted border-border hover:border-accent/40"
            }`}
          >
            {status === "All" ? "All" : status.replace("-", " ")}
          </button>
        ))}
      </div>

      {/* Tech tags row */}
      <div className="flex items-center gap-1.5 pb-2.5 border-b border-border overflow-x-auto no-scrollbar flex-nowrap sm:flex-wrap">
        <span className="text-xs font-mono text-muted mr-1 whitespace-nowrap flex-shrink-0">
          Tech:
        </span>
        {allTechs.slice(0, 12).map((tech) => (
          <button
            key={tech}
            type="button"
            onClick={() => updateFilters(tech, selectedStatus)}
            className={`px-2.5 py-1 sm:py-0.5 text-xs font-mono rounded-md border transition-colors whitespace-nowrap flex-shrink-0 ${
              selectedTech === tech
                ? "bg-text text-bg border-text font-semibold"
                : "bg-surface-2/60 text-muted border-border hover:text-text hover:border-border/80"
            }`}
          >
            {tech}
          </button>
        ))}
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <FolderGit2 className="w-10 h-10 text-muted mx-auto mb-3" />
          <h3 className="text-base font-bold text-text">No projects match your filter</h3>
          <p className="text-xs text-muted mt-1">Try selecting a different filter chip.</p>
          <button
            type="button"
            onClick={() => updateFilters("All", "All")}
            className="mt-4 inline-flex text-xs font-mono text-accent hover:underline"
          >
            Reset all filters
          </button>
        </div>
      ) : selectedTech === "All" && selectedStatus === "All" ? (
        <div className="space-y-12">
          {/* Featured 4 */}
          <div className="space-y-4">
            <div className="flex items-baseline justify-between gap-4 border-b border-border/70 pb-2.5">
              <h2 className="text-sm font-mono uppercase tracking-wider font-bold text-accent">
                Featured ({filteredProjects.filter((p) => p.featured).length})
              </h2>
              <span className="text-xs text-muted">
                Primary shipped &amp; staging-validated builds
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProjects
                .filter((p) => p.featured)
                .map((project) => (
                  <ProjectCard key={project.id} project={project} spotlight />
                ))}
            </div>
          </div>

          {/* Demoted Archive */}
          {filteredProjects.some((p) => !p.featured) && (
            <div className="space-y-4">
              <div className="flex items-baseline justify-between gap-4 border-b border-border/70 pb-2.5">
                <h2 className="text-sm font-mono uppercase tracking-wider font-bold text-muted">
                  More Projects &amp; Archive ({filteredProjects.filter((p) => !p.featured).length})
                </h2>
                <span className="text-xs text-muted">
                  Supporting tools, open source &amp; earlier builds
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects
                  .filter((p) => !p.featured)
                  .map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
