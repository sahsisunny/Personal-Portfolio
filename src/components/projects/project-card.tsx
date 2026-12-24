import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Bot,
  FolderGit2,
  GitPullRequest,
  Globe,
  Heart,
  Layers,
  MapPin,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import {
  ProjectActionButtons,
  getProjectCtaLabel,
  getProjectStatusStyle,
} from "@/components/projects/project-actions";
import type { Project } from "@/lib/schema";

interface ProjectCardProps {
  project: Project;
  spotlight?: boolean;
}

function getFallbackIcon(slug: string, className = "w-7 h-7 text-accent") {
  if (slug.includes("ai-chatbot")) return <Bot className={className} />;
  if (slug.includes("care-ring")) return <MapPin className={className} />;
  if (slug.includes("home-assets")) return <Layers className={className} />;
  if (slug.includes("linktree")) return <Globe className={className} />;
  if (slug.includes("shadi") || slug.includes("vivah")) {
    return <Heart className={className} />;
  }
  if (slug.includes("real-dev-squad") || slug.includes("rds")) {
    return <GitPullRequest className={className} />;
  }
  return <FolderGit2 className={className} />;
}

/**
 * Clean editorial project card used across /projects (Featured & Archive).
 * Features high-contrast labeled Live Site & GitHub buttons and single-destination stretched link.
 */
export function ProjectCard({ project, spotlight = false }: ProjectCardProps) {
  const primaryImage = project.images?.[0]
    ? typeof project.images[0] === "string"
      ? project.images[0]
      : project.images[0].src
    : null;
  const status = getProjectStatusStyle(project);
  const ctaLabel = getProjectCtaLabel(project);
  const metaTech = project.tech
    .slice(0, 2)
    .map((t) => t.replace(/\s+SDK\s+\d+$/i, ""))
    .join(" · ");

  const cardBody = (
    <div className="flex h-full flex-col">
      {/* Edge-to-edge 16:9 visual preview */}
      <div className="relative aspect-video w-full overflow-hidden border-b border-border/70 bg-surface-2">
        {primaryImage ? (
          <Image
            src={primaryImage}
            alt={`${project.title} preview`}
            fill
            sizes={
              spotlight
                ? "(max-width: 767px) 100vw, 50vw"
                : "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
            }
            loading="lazy"
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-2 via-surface to-accent/10">
            <div className="rounded-2xl border border-border/80 bg-surface p-3 shadow-xs transition-transform group-hover:scale-105">
              {getFallbackIcon(project.slug)}
            </div>
          </div>
        )}
      </div>

      {/* Text content */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Quiet tech & status row */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
          <span className="min-w-0 truncate text-muted">{metaTech}</span>

          {status && (
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap ${status.text}`}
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

        {/* Inline icon + primary stretched heading link */}
        <h3 className="mt-2 flex items-start gap-2.5 text-base font-bold leading-snug text-text transition-colors group-hover:text-accent sm:text-lg">
          {project.icon && (
            <Image
              src={project.icon}
              alt=""
              width={24}
              height={24}
              unoptimized={project.icon.endsWith(".svg")}
              className="mt-0.5 h-6 w-6 shrink-0 rounded-md border border-border/70 object-cover"
            />
          )}
          <Link
            href={`/projects/${project.slug}`}
            className="project-card-link line-clamp-2 after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none"
          >
            {project.title}
          </Link>
        </h3>

        {/* Summary (left-aligned, no hyphenation rivers) */}
        <p className="mb-4 mt-2 line-clamp-2 text-left! text-sm leading-relaxed text-muted hyphens-none!">
          {project.summary}
        </p>

        {/* Footer: clear CTA cue + high-contrast Live Site / GitHub buttons */}
        <footer className="mt-auto flex flex-wrap items-center justify-between gap-2.5 border-t border-border/60 pt-3.5">
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>

          <ProjectActionButtons project={project} size="sm" elevated />
        </footer>
      </div>
    </div>
  );

  if (spotlight) {
    return (
      <SpotlightCard
        spotlightColor="rgba(46, 124, 134, 0.14)"
        className="group relative h-full overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all duration-300 hover:border-accent/60 hover:shadow-lg has-[a.project-card-link:focus-visible]:border-accent has-[a.project-card-link:focus-visible]:ring-2 has-[a.project-card-link:focus-visible]:ring-accent/40"
      >
        <article className="h-full">{cardBody}</article>
      </SpotlightCard>
    );
  }

  return (
    <article className="group relative h-full overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all duration-300 hover:border-accent/60 hover:shadow-md has-[a.project-card-link:focus-visible]:border-accent has-[a.project-card-link:focus-visible]:ring-2 has-[a.project-card-link:focus-visible]:ring-accent/40">
      {cardBody}
    </article>
  );
}
