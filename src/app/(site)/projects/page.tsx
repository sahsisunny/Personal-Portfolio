import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjects, isFeatureEnabled } from "@/lib/data";
import { ProjectsView } from "@/components/projects/projects-view";
import { FolderGit2 } from "lucide-react";

const BASE_URL = "https://sunnysahsi.com";

export const metadata: Metadata = {
  title: "Projects & Architecture Case Studies",
  description:
    "Production case studies, high-performance Go backend microservices, autonomous AI agents, and full-stack web applications built by Sunny Sahsi.",
  keywords: [
    "Software Projects",
    "Go Backend",
    "AI Agents",
    "Next.js Case Studies",
    "TypeScript",
    "Full Stack Developer Portfolio",
    "Sunny Sahsi Projects",
  ],
  alternates: {
    canonical: `${BASE_URL}/projects`,
  },
  openGraph: {
    title: "Projects & Architecture Case Studies | Sunny Sahsi",
    description:
      "A curated collection of web apps, microservice integrations, and AI agent architectures built with Next.js, Go, and TypeScript.",
    url: `${BASE_URL}/projects`,
    type: "website",
    locale: "en_IN",
    siteName: "Sunny Sahsi Portfolio",
    images: [
      {
        url: `${BASE_URL}/og/default.png`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Sunny Sahsi Projects & Case Studies",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects & Architecture Case Studies | Sunny Sahsi",
    description:
      "A curated collection of web apps, microservice integrations, and AI agent architectures built with Next.js, Go, and TypeScript.",
    images: [`${BASE_URL}/og/default.png`],
    creator: "@sahsisunny",
    site: "@sahsisunny",
  },
};

export default function ProjectsPage() {
  if (!isFeatureEnabled("projects")) {
    notFound();
  }

  const projects = getProjects();
  const featuredCount = projects.filter((p) => p.featured).length;
  const liveCount = projects.filter((p) => Boolean(p.links.live)).length;
  const openSourceCount = projects.filter((p) => Boolean(p.links.repo)).length;

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Projects & Case Studies | Sunny Sahsi",
    description:
      "A curated collection of web apps, microservice integrations, and AI agent architectures built with Next.js, Go, and TypeScript.",
    url: `${BASE_URL}/projects`,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${BASE_URL}/#website` },
    hasPart: projects.map((p) => {
      const candidate = p.images && p.images[0] ? (typeof p.images[0] === "string" ? p.images[0] : p.images[0].src) : undefined;
      const imgRaw = candidate && !candidate.endsWith(".svg") ? candidate : "/og/default.png";
      const imgUrl = imgRaw.startsWith("http") ? imgRaw : `${BASE_URL}${imgRaw}`;
      return {
        "@type": "SoftwareApplication",
        name: p.title,
        url: `${BASE_URL}/projects/${p.slug}`,
        description: p.summary,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Cloud, Web",
        image: imgUrl,
        author: {
          "@id": `${BASE_URL}/#person`,
        },
      };
    }),
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: BASE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Projects",
        item: `${BASE_URL}/projects`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      <div className="py-12 md:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                <FolderGit2 className="h-4 w-4" />
                <span>Portfolio of Work</span>
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight text-text sm:text-5xl">
                Projects &amp; Case Studies
              </h1>
              <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">
                A curated collection of shipped desktop apps, mobile products, Go services, and AI agent architectures.
              </p>
            </div>

            {/* Dynamic summary metrics */}
            <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:shrink-0">
              <div className="rounded-xl border border-border bg-surface px-4 py-2.5 shadow-xs">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Total
                </dt>
                <dd className="mt-0.5 text-xl font-bold tabular-nums text-text">
                  {projects.length}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-surface px-4 py-2.5 shadow-xs">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Featured
                </dt>
                <dd className="mt-0.5 text-xl font-bold tabular-nums text-accent">
                  {featuredCount}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-surface px-4 py-2.5 shadow-xs">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Live Sites
                </dt>
                <dd className="mt-0.5 text-xl font-bold tabular-nums text-text">
                  {liveCount}
                </dd>
              </div>
              <div className="rounded-xl border border-border bg-surface px-4 py-2.5 shadow-xs">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Open Source
                </dt>
                <dd className="mt-0.5 text-xl font-bold tabular-nums text-text">
                  {openSourceCount}
                </dd>
              </div>
            </dl>
          </div>

          {/* Interactive Filter & List */}
          <ProjectsView initialProjects={projects} />
        </div>
      </div>
    </>
  );
}
