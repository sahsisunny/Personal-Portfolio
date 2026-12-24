"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import {
  ProjectActionButtons,
  getProjectCtaLabel,
  getProjectStatusStyle,
} from "@/components/projects/project-actions";
import type { Project } from "@/lib/schema";

interface FeaturedProjectsSectionProps {
  projects: Project[];
  totalCount?: number;
}

const AUTO_ADVANCE_MS = 6000;

export function FeaturedProjectsSection({
  projects,
  totalCount,
}: FeaturedProjectsSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [userPaused, setUserPaused] = React.useState(false);
  const [isInteracting, setIsInteracting] = React.useState(false);
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const tablistRef = React.useRef<HTMLDivElement>(null);

  const count = projects.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;
  const activeProject = projects[safeIndex];
  const archivedCount =
    totalCount && totalCount > count ? totalCount - count : 0;

  const isAutoPlaying =
    !prefersReducedMotion && !userPaused && !isInteracting && count > 1;

  React.useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, count, safeIndex]);

  const selectProject = (index: number) => {
    const next = ((index % count) + count) % count;
    setActiveIndex(next);
    tabRefs.current[next]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIndex = (index + 1) % count;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIndex = (index - 1 + count) % count;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = count - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      selectProject(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  if (!activeProject) return null;

  const activeImage = activeProject.images?.[0]
    ? typeof activeProject.images[0] === "string"
      ? activeProject.images[0]
      : activeProject.images[0].src
    : null;
  const activeStatus = getProjectStatusStyle(activeProject);
  const activeCta = getProjectCtaLabel(activeProject);

  return (
    <section
      id="projects"
      className="py-10 md:py-14"
      onMouseEnter={() => setIsInteracting(true)}
      onMouseLeave={() => setIsInteracting(false)}
      onFocusCapture={() => setIsInteracting(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsInteracting(false);
        }
      }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Compact Editorial Header */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="section-header-depth min-w-0">
            <h2 className="section-header-title text-3xl font-bold tracking-tight text-text sm:text-4xl">
              Selected Work
            </h2>
            <p className="section-header-sub mt-1.5 text-sm text-muted sm:text-[15px]">
              {count} showcased builds across AI, macOS, mobile &amp; open source
              {archivedCount > 0 ? ` — ${archivedCount} more in the archive.` : "."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {count > 1 && !prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? "Play project rotation" : "Pause project rotation"}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-mono font-medium text-text shadow-xs transition-colors hover:border-accent/60 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {userPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    <span>Play</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            )}

            <Link
              href="/projects"
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-surface px-3.5 text-xs font-semibold text-text shadow-xs transition-colors hover:border-accent hover:bg-accent hover:text-accent-contrast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span>
                {totalCount ? `View all ${totalCount} projects` : "View all projects"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Animated Interactive Split Spotlight */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Selector Tabs (horizontal scroll on mobile, stacked rail on desktop) */}
          <div className="flex flex-col justify-between gap-2.5 lg:col-span-5">
            <div
              ref={tablistRef}
              role="tablist"
              aria-label="Featured projects"
              onMouseLeave={() => setHoveredIndex(null)}
              className="flex snap-x snap-proximity gap-2 overflow-x-auto pb-1 no-scrollbar lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0"
            >
              {projects.map((project, index) => {
                const isActive = index === safeIndex;
                const isHovered = index === hoveredIndex;
                const status = getProjectStatusStyle(project);
                const shortTech = project.tech
                  .slice(0, 2)
                  .map((t) => t.replace(/\s+SDK(?:\s+\d+)?$/i, ""))
                  .join(" · ");

                return (
                  <button
                    key={project.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    id={`featured-tab-${project.slug}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectProject(index)}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onFocus={() => setHoveredIndex(index)}
                    onBlur={() => setHoveredIndex(null)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`group relative max-w-[72vw] flex-none cursor-pointer snap-start overflow-hidden rounded-xl border px-3 py-2 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:w-full lg:max-w-none lg:px-3.5 lg:py-2 ${
                      isActive
                        ? "border-accent/70! bg-surface shadow-sm"
                        : "border-border/50! bg-surface/40 hover:border-accent/55! hover:bg-surface-2/85 hover:shadow-xs"
                    }`}
                  >
                    {/* Gliding hover highlight for inactive items */}
                    {isHovered && !isActive && !prefersReducedMotion && (
                      <motion.span
                        layoutId="selected-work-hover-bg"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="pointer-events-none absolute inset-0 rounded-xl bg-accent/[0.08]"
                      />
                    )}

                    {/* Animated active background highlight */}
                    {isActive && !prefersReducedMotion && (
                      <motion.span
                        layoutId="selected-work-active-bg"
                        aria-hidden="true"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="pointer-events-none absolute inset-0 rounded-xl bg-surface shadow-xs"
                      />
                    )}

                    {/* Left accent bar (solid when active, subtle preview on hover) */}
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-y-2 left-0 w-1 rounded-r-full transition-all duration-200 ${
                        isActive
                          ? "bg-accent opacity-100"
                          : "bg-accent/60 opacity-0 group-hover:opacity-100"
                      }`}
                    />

                    <div
                      className={`relative z-10 flex items-center gap-2.5 transition-transform duration-200 ${
                        prefersReducedMotion || isActive
                          ? ""
                          : "group-hover:translate-x-1"
                      }`}
                    >
                      {project.icon ? (
                        <Image
                          src={project.icon}
                          alt=""
                          width={32}
                          height={32}
                          unoptimized={project.icon.endsWith(".svg")}
                          className={`h-8 w-8 shrink-0 rounded-lg border object-cover transition-transform duration-200 ${
                            isActive
                              ? "border-accent/50 scale-105"
                              : "border-border/70 opacity-85 group-hover:scale-105 group-hover:border-accent/45 group-hover:opacity-100"
                          }`}
                        />
                      ) : (
                        <span className="font-mono text-xs font-semibold text-muted">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`truncate text-sm font-bold leading-tight transition-colors duration-200 ${
                              isActive
                                ? "text-text"
                                : "text-text/80 group-hover:text-accent"
                            }`}
                          >
                            {project.title}
                          </span>
                          <span
                            className={`hidden shrink-0 font-mono text-[10px] transition-colors duration-200 sm:inline ${
                              isActive
                                ? "text-accent"
                                : "text-muted group-hover:text-accent"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="mt-0.5 hidden items-center justify-between gap-2 text-[11px] font-mono leading-tight lg:flex">
                          <span className="min-w-0 truncate text-muted transition-colors duration-200 group-hover:text-text/80">
                            {shortTech}
                          </span>
                          {status && (
                            <span
                              className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap ${status.text}`}
                            >
                              {status.dot && (
                                <span
                                  aria-hidden="true"
                                  className={`h-1.5 w-1.5 rounded-full ${status.dot}`}
                                />
                              )}
                              <span>{status.label}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Auto-advance progress line along active tab bottom */}
                    {isActive && isAutoPlaying && (
                      <motion.span
                        key={`progress-${safeIndex}`}
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: AUTO_ADVANCE_MS / 1000,
                          ease: "linear",
                        }}
                        className="pointer-events-none absolute inset-x-3 bottom-0 h-0.5 origin-left rounded-full bg-accent/80"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quiet prev/next pager on desktop for effortless browsing */}
            {count > 1 && (
              <div className="hidden items-center justify-between px-1 text-xs font-mono text-muted lg:flex">
                <span>
                  {String(safeIndex + 1).padStart(2, "0")} /{" "}
                  {String(count).padStart(2, "0")}
                  {userPaused
                    ? " · Paused"
                    : isInteracting
                      ? " · Holding"
                      : " · Auto-cycling"}
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => selectProject(safeIndex - 1)}
                    aria-label="Previous featured project"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => selectProject(safeIndex + 1)}
                    aria-label="Next featured project"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Animated Showcase Stage */}
          <div
            role="tabpanel"
            aria-labelledby={`featured-tab-${activeProject.slug}`}
            className="lg:col-span-7"
          >
            <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-md">
              {/* Animated 16:9 Screenshot Preview */}
              <div className="relative aspect-video w-full overflow-hidden border-b border-border/80 bg-surface-2">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeProject.id}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, scale: 1.035, y: 8 }
                    }
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.985, y: -6 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.36,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute inset-0"
                  >
                    <Link
                      href={`/projects/${activeProject.slug}`}
                      className="group/preview relative block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                      aria-label={`Open ${activeProject.title} ${activeCta.toLowerCase()}`}
                    >
                      {activeImage && (
                        <Image
                          src={activeImage}
                          alt={`${activeProject.title} interface preview`}
                          fill
                          sizes="(max-width: 1023px) 100vw, 660px"
                          priority={safeIndex === 0}
                          className={`object-cover object-top transition-transform duration-700 ease-out ${
                            prefersReducedMotion
                              ? ""
                              : "group-hover/preview:scale-[1.03]"
                          }`}
                        />
                      )}

                      {/* Subtle hover cue */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-lg border border-white/25 bg-black/65 px-2.5 py-1 text-xs font-semibold text-white opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover/preview:opacity-100"
                      >
                        <span>Open {activeCta}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Animated Meta + Clear Visible Buttons */}
              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`meta-${activeProject.id}`}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.25,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {activeProject.icon && (
                          <Image
                            src={activeProject.icon}
                            alt=""
                            width={24}
                            height={24}
                            unoptimized={activeProject.icon.endsWith(".svg")}
                            className="h-6 w-6 shrink-0 rounded-md border border-border/70 object-cover"
                          />
                        )}
                        <h3 className="text-lg font-bold leading-tight text-text sm:text-xl">
                          <Link
                            href={`/projects/${activeProject.slug}`}
                            className="transition-colors hover:text-accent"
                          >
                            {activeProject.title}
                          </Link>
                        </h3>
                      </div>

                      {activeStatus && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-mono font-medium ${activeStatus.pill}`}
                        >
                          {activeStatus.dot && (
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 rounded-full ${activeStatus.dot}`}
                            />
                          )}
                          <span>{activeStatus.label}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-left! text-sm leading-relaxed text-muted hyphens-none!">
                      {activeProject.summary}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {activeProject.tech.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-border/80 bg-surface-2 px-2 py-0.5 font-mono text-[11px] text-text/90"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* High-contrast action buttons: Case Study, Live Site, GitHub */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/70 pt-3">
                  <Link
                    href={`/projects/${activeProject.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-semibold text-text transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span>{activeCta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <ProjectActionButtons project={activeProject} size="sm" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
