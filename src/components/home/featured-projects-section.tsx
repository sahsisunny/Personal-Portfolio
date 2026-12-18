"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProjectCard } from "@/components/projects/project-card";
import type { Project } from "@/lib/schema";

interface FeaturedProjectsSectionProps {
  projects: Project[];
}

export function FeaturedProjectsSection({ projects }: FeaturedProjectsSectionProps) {
  const [filter, setFilter] = React.useState<string>("all");

  const categories = [
    { id: "all", label: "All Featured" },
    { id: "ai", label: "AI & Agents" },
    { id: "fullstack", label: "Full Stack & Web" },
    { id: "opensource", label: "Open Source" },
    { id: "mobile", label: "Mobile & Real-Time" },
  ];

  const filteredProjects = projects.filter((p) => {
    if (filter === "all") return true;
    if (filter === "ai") {
      return (
        p.slug.includes("ai-chatbot") ||
        p.tech.some((t) => t.includes("LLM") || t.includes("Claude") || t.includes("Gemini"))
      );
    }
    if (filter === "fullstack") {
      return p.tech.includes("Next.js") || p.tech.includes("Go") || p.tech.includes("Fastify");
    }
    if (filter === "opensource") {
      return (
        p.slug.includes("real-dev-squad") ||
        p.slug.includes("rds") ||
        p.role.toLowerCase().includes("open source") ||
        p.summary.toLowerCase().includes("open-source")
      );
    }
    if (filter === "mobile") {
      return (
        p.slug.includes("care-ring") ||
        p.slug.includes("home-assets") ||
        p.tech.includes("React Native")
      );
    }
    return true;
  });

  return (
    <section id="projects" className="py-16 md:py-24 border-b border-border">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
              Selected Work
            </h2>
            <p className="mt-2 text-muted text-base max-w-xl">
              Selected web, backend, desktop, and AI work.
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline self-start sm:self-auto"
          >
            <span>View all projects</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-mono transition-all ${
                filter === cat.id
                  ? "bg-accent text-accent-contrast font-medium shadow-xs"
                  : "bg-surface border border-border text-muted hover:text-text hover:border-accent/50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Featured Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} spotlight />
          ))}
        </div>
      </div>
    </section>
  );
}
