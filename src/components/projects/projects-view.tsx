"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FolderGit2, RotateCcw } from "lucide-react";
import { ProjectCard } from "@/components/projects/project-card";
import { useConsent } from "@/components/consent/consent-provider";
import { PREF_KEYS, getPreference, setPreference } from "@/lib/consent";
import type { Project } from "@/lib/schema";

interface ProjectsViewProps {
  initialProjects: Project[];
}

type ProjectType = "All" | "desktop" | "mobile" | "web" | "ai-systems";

const TYPE_OPTIONS: { value: ProjectType; label: string }[] = [
  { value: "All", label: "All" },
  { value: "desktop", label: "Desktop App" },
  { value: "mobile", label: "Mobile App" },
  { value: "web", label: "Web App" },
  { value: "ai-systems", label: "AI & Systems" },
];

const VALID_TYPES = new Set<string>(TYPE_OPTIONS.map((o) => o.value));

function getProjectTypes(project: Project): Exclude<ProjectType, "All">[] {
  const techs = project.tech.map((t) => t.toLowerCase());
  const hasAny = (terms: string[]) =>
    terms.some((term) => techs.some((t) => t.includes(term)));

  const types: Exclude<ProjectType, "All">[] = [];
  const isDesktop = hasAny(["swift 6", "swiftui", "appkit", "electron", "macos"]);
  const isMobile = hasAny(["react native", "expo"]);
  const isWeb =
    !isDesktop && hasAny(["next.js", "ember", "vanilla javascript"]);
  const isAiSystems =
    hasAny(["llm api", "rest microservice", "pgvector", "zero-trust rbac"]) ||
    (techs.includes("go") && !isWeb);

  if (isDesktop) types.push("desktop");
  if (isMobile) types.push("mobile");
  if (isWeb) types.push("web");
  if (isAiSystems) types.push("ai-systems");

  return types.length > 0 ? types : ["web"];
}

export function ProjectsView({ initialProjects }: ProjectsViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const { hydrated, consent } = useConsent();
  const [overrideType, setOverrideType] = React.useState<ProjectType | null>(
    null
  );

  const projectTypeMap = React.useMemo(() => {
    const map = new Map<string, Exclude<ProjectType, "All">[]>();
    for (const p of initialProjects) {
      map.set(p.id, getProjectTypes(p));
    }
    return map;
  }, [initialProjects]);

  const saved = React.useMemo(() => {
    if (!hydrated || !consent?.preferences) return null;
    return getPreference<{ type?: string }>(PREF_KEYS.projectsFilter, {
      type: "All",
    });
  }, [hydrated, consent?.preferences]);

  const selectedType: ProjectType =
    overrideType ??
    (saved?.type && VALID_TYPES.has(saved.type)
      ? (saved.type as ProjectType)
      : "All");

  const updateType = (nextType: ProjectType) => {
    setOverrideType(nextType);
    if (consent?.preferences) {
      setPreference(PREF_KEYS.projectsFilter, { type: nextType });
    }
  };

  const resetAll = () => {
    updateType("All");
  };

  const isFiltered = selectedType !== "All";

  const filteredProjects = React.useMemo(() => {
    return initialProjects
      .filter(
        (project) =>
          selectedType === "All" ||
          (projectTypeMap.get(project.id)?.includes(selectedType) ?? false)
      )
      .sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
  }, [initialProjects, projectTypeMap, selectedType]);

  return (
    <div className="space-y-8">
      {/* Minimal Type Filter */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface/80 p-2 shadow-xs backdrop-blur-sm">
        <div
          role="group"
          aria-label="Filter projects by type"
          className="flex flex-wrap items-center gap-1"
        >
          {TYPE_OPTIONS.map((option) => {
            const isSelected = selectedType === option.value;
            const count =
              option.value === "All"
                ? initialProjects.length
                : initialProjects.filter((p) =>
                    projectTypeMap
                      .get(p.id)
                      ?.includes(option.value as Exclude<ProjectType, "All">)
                  ).length;

            if (count === 0 && option.value !== "All") return null;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateType(option.value)}
                className={`relative rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  isSelected
                    ? "font-semibold text-accent-contrast"
                    : "text-muted hover:bg-surface-2 hover:text-text"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="projects-type-pill"
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 32 }
                    }
                    className="pointer-events-none absolute inset-0 rounded-xl bg-accent shadow-xs"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{option.label}</span>
                  <span
                    className={`font-mono text-[10px] ${
                      isSelected ? "opacity-85" : "text-muted/75"
                    }`}
                  >
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {isFiltered && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-xl border border-border bg-surface px-2.5 text-xs font-mono text-muted transition-colors hover:border-accent/50 hover:text-text"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Results count when filtered */}
      {isFiltered && (
        <p className="font-mono text-xs text-muted">
          Showing <strong className="text-text">{filteredProjects.length}</strong>{" "}
          of {initialProjects.length} projects
        </p>
      )}

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-border py-16 text-center"
        >
          <FolderGit2 className="mx-auto mb-3 h-10 w-10 text-muted" />
          <h3 className="text-base font-bold text-text">
            No projects match your filter
          </h3>
          <p className="mt-1 text-xs text-muted">
            Try picking another project type.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast transition-opacity hover:opacity-90"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset filters</span>
          </button>
        </motion.div>
      ) : (
        <motion.div
          layout={!prefersReducedMotion}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                layout={!prefersReducedMotion}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 0.96, y: 10 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.28,
                  delay: prefersReducedMotion
                    ? 0
                    : isFiltered
                      ? 0
                      : Math.min((idx % 3) * 0.04, 0.08),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <ProjectCard project={project} spotlight={project.featured} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
