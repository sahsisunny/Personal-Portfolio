import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bot,
  ExternalLink,
  FolderGit2,
  GitPullRequest,
  Globe,
  Heart,
  Layers,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { Project } from "@/lib/schema";

interface ProjectCardProps {
  project: Project;
  spotlight?: boolean;
}

function getProjectIcon(slug: string) {
  if (slug.includes("ai-chatbot")) return <Bot className="w-8 h-8 text-accent" />;
  if (slug.includes("care-ring")) return <MapPin className="w-8 h-8 text-accent" />;
  if (slug.includes("home-assets")) return <Layers className="w-8 h-8 text-accent" />;
  if (slug.includes("linktree")) return <Globe className="w-8 h-8 text-accent" />;
  if (slug.includes("shadi") || slug.includes("vivah")) return <Heart className="w-8 h-8 text-accent" />;
  if (slug.includes("real-dev-squad") || slug.includes("rds")) {
    return <GitPullRequest className="w-8 h-8 text-accent" />;
  }
  return <FolderGit2 className="w-8 h-8 text-accent" />;
}

function getYearLabel(project: Project): string {
  const raw = project.period.end ?? project.period.start;
  if (!raw) return "";
  return raw.slice(0, 4);
}

function getStatusBadge(project: Project, isOpenSource: boolean) {
  if (project.releaseLabel) {
    const isStaging =
      project.status === "in-progress" ||
      project.releaseLabel.toLowerCase().includes("staging");
    const isWip = project.status === "work-in-progress";
    const isShipped = project.releaseLabel.toLowerCase().includes("shipped");

    if (isStaging) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/10 border border-sky-500/25 px-2 py-0.5 text-[11px] font-mono text-sky-700 dark:text-sky-300 shrink-0">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
          {project.releaseLabel}
        </span>
      );
    }
    if (isWip) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-[11px] font-mono text-amber-700 dark:text-amber-300 shrink-0">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          {project.releaseLabel}
        </span>
      );
    }
    if (isShipped) {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-300 shrink-0">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {project.releaseLabel}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-surface-2 border border-border px-2 py-0.5 text-[11px] font-mono text-muted shrink-0">
        {project.releaseLabel}
      </span>
    );
  }

  if (project.status === "in-progress") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300 shrink-0">
        <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
        In Progress
      </span>
    );
  }
  if (project.status === "work-in-progress") {
    return (
      <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-300 shrink-0">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        WIP
      </span>
    );
  }
  if (isOpenSource) {
    return <span className="text-sky-700 dark:text-sky-300 shrink-0">Open Source</span>;
  }
  const yearLabel = getYearLabel(project);
  return yearLabel ? <span className="shrink-0">{yearLabel}</span> : null;
}

/**
 * Editorial Inset Frame project card used across Home and /projects.
 */
export function ProjectCard({ project, spotlight = false }: ProjectCardProps) {
  const isConfidential = project.visibility === "public-after-review";
  const isOpenSource =
    project.role.toLowerCase().includes("open source") ||
    project.slug.includes("real-dev-squad");
  const primaryImage = project.images?.[0]
    ? typeof project.images[0] === "string"
      ? project.images[0]
      : project.images[0].src
    : null;
  const metaTech = project.tech.slice(0, 2).join(" · ");

  const cardInner = (
    <div className="flex flex-col h-full justify-between">
      <div>
        {/* Inset 16:9 visual frame */}
        <Link
          href={`/projects/${project.slug}`}
          className="relative block aspect-video w-full rounded-xl overflow-hidden border border-border/80 bg-surface-2"
          aria-label={`View ${project.title} case study`}
        >
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={`${project.title} - ${project.summary}`}
              title={`${project.title} - ${project.summary}`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              loading="lazy"
              className="object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-surface-2 via-surface to-accent/10 flex items-center justify-center p-6">
              <div className="p-3 rounded-2xl bg-surface border border-border/80 shadow-xs group-hover:scale-105 transition-transform">
                {getProjectIcon(project.slug)}
              </div>
            </div>
          )}
        </Link>

        {/* Metadata, icon, title, and concise 2-line pitch */}
        <div className="px-1.5 pt-3.5 space-y-2.5">
          <div className="flex items-center gap-3">
            {/* Official Project Icon */}
            <div className="relative h-10 w-10 shrink-0 rounded-xl overflow-hidden border border-border/80 bg-surface-2 shadow-xs flex items-center justify-center">
              {project.icon ? (
                <Image
                  src={project.icon}
                  alt={`${project.title} icon`}
                  width={40}
                  height={40}
                  unoptimized={project.icon.endsWith(".svg")}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="scale-75">{getProjectIcon(project.slug)}</div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-muted">
                <span className="truncate">{metaTech}</span>
                {getStatusBadge(project, isOpenSource)}
              </div>

              <h3 className="text-base sm:text-lg font-bold text-text group-hover:text-accent transition-colors leading-snug truncate mt-0.5">
                <Link href={`/projects/${project.slug}`}>{project.title}</Link>
              </h3>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
            {project.summary}
          </p>

          {project.resultLine && (
            <p className="text-[11px] font-mono text-text/90 bg-surface-2/70 border border-border/60 rounded-lg px-2.5 py-1.5 leading-snug">
              {project.resultLine}
            </p>
          )}
        </div>
      </div>

      {/* Quiet footer */}
      <div className="px-1.5 pt-4 mt-2 flex items-center justify-between gap-3 text-xs">
        <Link
          href={`/projects/${project.slug}`}
          className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
        >
          <span>
            {project.slug === "real-dev-squad"
              ? "My Journey"
              : isConfidential
                ? "Architecture"
                : "Case study"}
          </span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>

        {isConfidential && !project.links.repo && !project.links.live ? (
          <span className="inline-flex items-center gap-1 font-mono text-muted">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
            <span>Sanitized</span>
          </span>
        ) : (
          <div className="flex items-center gap-1.5">
            {project.links.repo && (
              <a
                href={project.links.repo}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-md text-muted hover:text-text hover:bg-surface-2 transition-colors"
                aria-label={`${project.title} GitHub repository`}
              >
                <GithubIcon className="w-4 h-4" />
              </a>
            )}
            {project.links.live && (
              <a
                href={project.links.live}
                target="_blank"
                rel="noreferrer"
                className="p-1.5 rounded-md text-muted hover:text-text hover:bg-surface-2 transition-colors"
                aria-label={`${project.title} live site`}
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (spotlight) {
    return (
      <SpotlightCard className="group rounded-2xl p-3.5 shadow-xs hover:border-accent/60 hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300">
        {cardInner}
      </SpotlightCard>
    );
  }

  return (
    <article className="group rounded-2xl border border-border bg-surface p-3.5 shadow-xs hover:border-accent/60 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300">
      {cardInner}
    </article>
  );
}
