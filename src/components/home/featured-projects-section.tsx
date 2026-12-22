import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProjectCard } from "@/components/projects/project-card";
import type { Project } from "@/lib/schema";

interface FeaturedProjectsSectionProps {
  projects: Project[];
  totalCount?: number;
}

export function FeaturedProjectsSection({
  projects,
  totalCount,
}: FeaturedProjectsSectionProps) {
  const archivedCount =
    totalCount && totalCount > projects.length
      ? totalCount - projects.length
      : 0;

  return (
    <section id="projects" className="py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="section-header-depth">
            <h2 className="section-header-title text-3xl font-bold tracking-tight text-text sm:text-4xl">
              Selected Work
            </h2>
            <p className="section-header-sub mt-2 text-muted text-base max-w-xl">
              {projects.length} featured builds across AI systems, mobile, and native macOS
              {archivedCount > 0 ? ` — plus ${archivedCount} more in the archive.` : "."}
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline self-start sm:self-auto"
          >
            <span>
              {totalCount ? `View all ${totalCount} projects` : "View all projects"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Focused 2x2 Featured Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} spotlight />
          ))}
        </div>
      </div>
    </section>
  );
}
