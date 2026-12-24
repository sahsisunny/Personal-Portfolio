import { ArrowUpRight, Globe, ShieldAlert } from "lucide-react";
import { GithubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/schema";

export interface ProjectStatusStyle {
  label: string;
  dot: string | null;
  text: string;
  pill: string;
}

export function getProjectStatusStyle(project: Project): ProjectStatusStyle | null {
  const label = project.releaseLabel ?? "";
  const lower = label.toLowerCase();

  if (label) {
    if (project.status === "in-progress" || lower.includes("staging")) {
      return {
        label,
        dot: "bg-sky-500",
        text: "text-sky-700 dark:text-sky-300",
        pill: "bg-sky-500/10 border-sky-500/30 text-sky-800 dark:text-sky-200",
      };
    }
    if (project.status === "work-in-progress" || lower.includes("beta")) {
      return {
        label,
        dot: "bg-amber-500",
        text: "text-amber-700 dark:text-amber-300",
        pill: "bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200",
      };
    }
    if (lower.includes("shipped")) {
      return {
        label,
        dot: "bg-emerald-500",
        text: "text-emerald-700 dark:text-emerald-300",
        pill: "bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200",
      };
    }
    return {
      label,
      dot: "bg-accent",
      text: "text-muted",
      pill: "bg-surface-2 border-border text-text",
    };
  }

  if (project.status === "in-progress") {
    return {
      label: "In Progress",
      dot: "bg-sky-500",
      text: "text-sky-700 dark:text-sky-300",
      pill: "bg-sky-500/10 border-sky-500/30 text-sky-800 dark:text-sky-200",
    };
  }
  if (project.status === "work-in-progress") {
    return {
      label: "WIP",
      dot: "bg-amber-500",
      text: "text-amber-700 dark:text-amber-300",
      pill: "bg-amber-500/10 border-amber-500/30 text-amber-800 dark:text-amber-200",
    };
  }

  const year = (project.period.end ?? project.period.start ?? "").slice(0, 4);
  return year
    ? {
        label: year,
        dot: null,
        text: "text-muted",
        pill: "bg-surface-2 border-border text-muted",
      }
    : null;
}

export function getProjectCtaLabel(project: Project): string {
  if (project.slug === "real-dev-squad") return "My journey";
  if (project.visibility === "public-after-review") return "Architecture";
  return "Case study";
}

export function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

interface ProjectActionButtonsProps {
  project: Project;
  size?: "sm" | "md" | "lg";
  /** Show hostname hint on live link (used on detail hero) */
  showHost?: boolean;
  /** Stretch buttons into an equal-width row flush with container edges */
  fullWidth?: boolean;
  /** Keep buttons above stretched card overlays */
  elevated?: boolean;
  className?: string;
}

/**
 * High-contrast, clearly labeled buttons for a project's Landing Page (Live Site)
 * and GitHub repository. Designed to be immediately visible in both light and dark themes.
 */
export function ProjectActionButtons({
  project,
  size = "sm",
  showHost = false,
  fullWidth = false,
  elevated = false,
  className,
}: ProjectActionButtonsProps) {
  const isConfidential = project.visibility === "public-after-review";
  const hasLive = Boolean(project.links.live);
  const hasRepo = Boolean(project.links.repo);

  const zClass = elevated ? "relative z-10" : "";

  const sizeStyles =
    size === "lg"
      ? "px-4 py-2.5 text-sm gap-2 rounded-xl"
      : size === "md"
        ? "px-3.5 py-2 text-xs font-semibold gap-1.5 rounded-lg"
        : "px-2.5 py-1.5 text-xs font-semibold gap-1.5 rounded-lg";

  const iconSize = size === "lg" ? "w-4 h-4" : "w-3.5 h-3.5";

  if (!hasLive && !hasRepo) {
    if (!isConfidential) return null;
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center border border-amber-500/35 bg-amber-500/10 font-mono font-medium text-amber-800 dark:text-amber-200",
          fullWidth && "w-full",
          sizeStyles,
          className
        )}
      >
        <ShieldAlert className={cn(iconSize, "shrink-0 text-amber-600 dark:text-amber-400")} />
        <span>{size === "lg" ? "Sanitized · Private enterprise repo" : "Sanitized"}</span>
      </span>
    );
  }

  return (
    <div
      className={cn(
        fullWidth
          ? hasLive && hasRepo
            ? "grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2"
            : "grid w-full grid-cols-1"
          : "flex flex-wrap items-center gap-2",
        className
      )}
    >
      {project.links.live && (
        <a
          href={project.links.live}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.title} live site (${getHostname(project.links.live)})`}
          className={cn(
            "inline-flex items-center justify-center whitespace-nowrap font-semibold bg-accent text-accent-contrast shadow-xs transition-all duration-200 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            fullWidth && "w-full",
            sizeStyles,
            zClass
          )}
        >
          <Globe className={cn(iconSize, "shrink-0")} />
          <span>{showHost ? `Live Site · ${getHostname(project.links.live)}` : size === "lg" ? "Visit Live Site" : "Live Site"}</span>
          <ArrowUpRight className={cn(iconSize, "shrink-0 opacity-85")} />
        </a>
      )}

      {project.links.repo && (
        <a
          href={project.links.repo}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${project.title} source code on GitHub`}
          className={cn(
            "inline-flex items-center justify-center whitespace-nowrap font-semibold bg-text text-bg shadow-xs transition-all duration-200 hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            fullWidth && "w-full",
            sizeStyles,
            zClass
          )}
        >
          <GithubIcon className={cn(iconSize, "shrink-0")} />
          <span>{size === "lg" ? "View on GitHub" : "GitHub"}</span>
          {size === "lg" && <ArrowUpRight className={cn(iconSize, "shrink-0 opacity-80")} />}
        </a>
      )}
    </div>
  );
}
