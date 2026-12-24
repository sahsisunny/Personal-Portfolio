import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  getProjects,
  getProjectBySlug,
  isFeatureEnabled,
} from "@/lib/data";
import { getProjectCaseStudyMdx } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";
import { ModernBlogRenderer } from "@/components/blog/modern-blog-renderer";
import {
  ProjectActionButtons,
  getProjectStatusStyle,
} from "@/components/projects/project-actions";
import { ProjectScrollProgress } from "@/components/projects/project-scroll-progress";

interface PageProps {
  params: Promise<{ slug: string }>;
}

const BASE_URL = "https://sunnysahsi.com";

const SHORT_HIGHLIGHTS: Record<string, string[]> = {
  "ai-chatbot-agent": [
    "Go multi-service orchestrator",
    "Caller-scoped JWT & tenant isolation",
    "Date-anchor & timezone invariants",
    "Async routines with approvals",
  ],
  devdock: [
    "Profiles & .code-workspace launcher",
    "5-tab project command center",
    "Multi-account GitHub & Git identity",
    "macOS, Windows & Linux releases",
  ],
  reclaim: [
    "Parallel APFS scanner",
    "Sunburst, Treemap & List views",
    "SafetyGuard & Trash-First Undo",
    "SHA-256 & dHash deduplication",
  ],
  paisio: [
    "Unified 8-type personal ledger",
    "Natural-language quick-add",
    "Loan & EMI payoff engine",
    "Encrypted backups & 24 locales",
  ],
  foldermint: [
    "320 lossless WebP folder icons",
    "Custom Icon Studio & textures",
    "On-device Image Playground (26+)",
    "Bulk apply & one-click restore",
  ],
  sourcebound: [
    "Table-safe PDF parser",
    "Hybrid pgvector + FTS (RRF)",
    "Grounded answers & citations",
    "Per-user tenant isolation",
  ],
  dewey: [
    "Spatial sorting canvas & list",
    "On-device OCR & AI naming",
    "Dry-run & one-click Undo",
    "Auto-Sort & Private Vault",
  ],
  "vivah-manager": [
    "Offline SQLite & .wmbackup",
    "Drag-and-drop Day Grid",
    "Vyavhar & budget charts",
    "Local SIM bulk SMS & PDF",
  ],
  "care-ring": [
    "WebSocket live telemetry",
    "Sub-1%/hr battery gating",
    "PostGIS safe-zone alerts",
    "One-touch SOS siren",
  ],
  "home-assets": [
    "Turborepo + shared Zod schemas",
    "Gemini 2.5 Flash invoice OCR",
    "BullMQ warranty expiry alerts",
    "Next.js web & Expo mobile",
  ],
  gittrackr: [
    "Unified PR & issue cockpit",
    "Velocity & lead-time charts",
    "Zero-DB GitHub proxy",
    "Multi-org switcher & Resend",
  ],
  linktree: [
    "SSR dynamic /[uri] pages",
    "Authenticated Server Actions",
    "Live mobile preview frame",
    "Zero ad pixels or trackers",
  ],
  "real-dev-squad": [
    "Daily 5 AM async standups",
    "Vanilla JS elevator challenge",
    "Core org member (5 votes)",
    "JS, Ember, Next.js & Go PRs",
  ],
};

function getCompactHighlights(slug: string, fallback: string[]): string[] {
  if (SHORT_HIGHLIGHTS[slug]) return SHORT_HIGHLIGHTS[slug];
  return fallback.slice(0, 4).map((item) => {
    const clean = item.replace(/\s*\([^)]*\)/g, "").split(/[—–.;:]/)[0].trim();
    return clean.length > 48 ? `${clean.slice(0, 45).trimEnd()}…` : clean;
  });
}

export async function generateStaticParams() {
  const projects = getProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  if (!isFeatureEnabled("projects")) {
    return {
      title: "Project Not Found",
    };
  }

  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  const projectUrl = `${BASE_URL}/projects/${project.slug}`;
  const isRDS = project.slug === "real-dev-squad";
  const candidateImg = project.images && project.images[0]
    ? typeof project.images[0] === "string"
      ? project.images[0]
      : project.images[0].src
    : undefined;
  const firstImg = candidateImg && !candidateImg.endsWith(".svg") ? candidateImg : "/og/default.png";
  const imageUrl = firstImg.startsWith("http") ? firstImg : `${BASE_URL}${firstImg}`;
  const ogImageType = imageUrl.toLowerCase().endsWith(".png")
    ? "image/png"
    : imageUrl.toLowerCase().endsWith(".jpg") || imageUrl.toLowerCase().endsWith(".jpeg")
    ? "image/jpeg"
    : undefined;

  return {
    title: isRDS
      ? `${project.title} — Open Source Engineering Journey`
      : `${project.title} — ${project.releaseLabel || project.status.replace("-", " ")}`,
    description: project.summary,
    keywords: [
      ...project.tech,
      project.role,
      isRDS ? "Engineering Journey" : "Case Study",
      isRDS ? "Learnings & Experience" : "Software Architecture",
      "Full Stack Development",
      "Sunny Sahsi",
    ],
    authors: [{ name: "Sunny Sahsi", url: BASE_URL }],
    creator: "Sunny Sahsi",
    publisher: "Sunny Sahsi",
    alternates: {
      canonical: projectUrl,
    },
    openGraph: {
      type: "article",
      locale: "en_IN",
      url: projectUrl,
      title: `${project.title} | Sunny Sahsi`,
      description: project.summary,
      siteName: "Sunny Sahsi Portfolio",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: firstImg === "/og/default.png" ? 630 : 675,
          ...(ogImageType ? { type: ogImageType } : {}),
          alt: `${project.title} showcase`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Sunny Sahsi`,
      description: project.summary,
      images: [imageUrl],
      creator: "@sahsisunny",
      site: "@sahsisunny",
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  if (!isFeatureEnabled("projects")) {
    notFound();
  }

  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const allProjects = getProjects();
  const currentIndex = allProjects.findIndex((p) => p.slug === slug);
  const prevProject = currentIndex > 0 ? allProjects[currentIndex - 1] : null;
  const nextProject = currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : null;

  const mdxContent = getProjectCaseStudyMdx(slug);
  const isConfidential = project.visibility === "public-after-review";
  const isRDS = project.slug === "real-dev-squad";
  const status = getProjectStatusStyle(project);

  const mdxHasOverview = Boolean(
    mdxContent && /^##?\s+(overview|1\.\s*executive|case study)/im.test(mdxContent)
  );
  const showContextBlock = !mdxHasOverview && Boolean(project.description);

  const projectUrl = `${BASE_URL}/projects/${project.slug}`;
  const candidateImg = project.images && project.images[0]
    ? typeof project.images[0] === "string"
      ? project.images[0]
      : project.images[0].src
    : undefined;
  const firstImg = candidateImg && !candidateImg.endsWith(".svg") ? candidateImg : "/og/default.png";
  const imageUrl = firstImg.startsWith("http") ? firstImg : `${BASE_URL}${firstImg}`;

  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    headline: project.title,
    description: project.summary,
    url: project.links.live || projectUrl,
    image: imageUrl,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Cloud, Web, Cross-Platform",
    programmingLanguage: project.tech,
    author: { "@id": `${BASE_URL}/#person` },
    creator: { "@id": `${BASE_URL}/#person` },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    ...(project.links.repo ? { codeRepository: project.links.repo } : {}),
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
      {
        "@type": "ListItem",
        position: 3,
        name: project.title,
        item: projectUrl,
      },
    ],
  };

  return (
    <>
      <script
        key="software-jsonld"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }}
      />
      <script
        key="breadcrumbs-jsonld"
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />

      <ProjectScrollProgress />

      <article className="project-content prose-editorial py-10 md:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Navigation Breadcrumb */}
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 font-mono text-xs font-medium text-text shadow-xs transition-colors hover:border-accent hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Projects</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2">
              {project.featured && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-amber-800 dark:text-amber-200">
                  <Sparkles className="h-3 w-3" />
                  Featured
                </span>
              )}
              {status && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium ${status.pill}`}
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

          {/* Structured 2-Column Editorial Hero */}
          <header className="mb-10 border-b border-border pb-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
              {/* Left: Identity, Aligned Actions & Clean Spec Table */}
              <div className="flex flex-col lg:col-span-5">
                <div className="flex items-center gap-3.5">
                  {project.icon && (
                    <Image
                      src={project.icon}
                      alt=""
                      width={48}
                      height={48}
                      unoptimized={project.icon.endsWith(".svg")}
                      className="h-12 w-12 shrink-0 rounded-xl border border-border bg-surface object-cover shadow-xs"
                    />
                  )}
                  <h1 className="text-3xl font-extrabold tracking-tight text-text sm:text-4xl">
                    {project.title}
                  </h1>
                </div>

                <p className="mt-3.5 text-left! text-[15px] leading-relaxed text-muted hyphens-none! sm:text-base">
                  {project.summary}
                </p>

                {/* Primary CTAs — equal-width, flush with edges */}
                <div className="mt-5">
                  <ProjectActionButtons project={project} size="lg" fullWidth />
                </div>

                {/* Minimal Hairline Specification Rows (no redundant status/visibility) */}
                <dl className="mt-6 divide-y divide-border/60 border-y border-border/70 text-xs">
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="shrink-0 font-mono uppercase tracking-wider text-muted">
                      Role
                    </dt>
                    <dd className="text-right font-medium text-text">
                      {project.role}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="shrink-0 font-mono uppercase tracking-wider text-muted">
                      Timeline
                    </dt>
                    <dd className="text-right font-mono font-medium text-text">
                      {project.period.start ? formatDate(project.period.start) : "Ongoing"}
                      {project.period.end && project.period.end !== project.period.start
                        ? ` — ${formatDate(project.period.end)}`
                        : ""}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-4 py-2.5">
                    <dt className="pt-0.5 font-mono uppercase tracking-wider text-muted">
                      Stack
                    </dt>
                    <dd className="flex flex-wrap justify-end gap-1.5">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-surface-2/80 px-2 py-0.5 font-mono text-[11px] text-text/90"
                        >
                          {t}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Right: Above-the-fold 16:9 Showcase Preview */}
              {project.images && project.images[0] && (
                <div className="lg:col-span-7">
                  <div className="group overflow-hidden rounded-2xl border border-border bg-surface shadow-lg">
                    <div className="relative aspect-video w-full overflow-hidden bg-surface-2">
                      <Image
                        src={
                          typeof project.images[0] === "string"
                            ? project.images[0]
                            : project.images[0].src
                        }
                        alt={`${project.title} - ${project.summary}`}
                        title={`${project.title} - ${project.summary}`}
                        fill
                        sizes="(max-width: 1023px) 100vw, 660px"
                        priority
                        fetchPriority="high"
                        className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Contextual Status / Confidentiality Notices */}
            {(project.status === "in-progress" || isConfidential) && (
              <div className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-2">
                {project.status === "in-progress" && (
                  <div className="flex items-start gap-3 rounded-xl border border-sky-500/30 bg-sky-500/10 p-4 font-mono text-xs text-sky-900 dark:text-sky-200">
                    <span
                      className="select-none text-base leading-none"
                      aria-hidden="true"
                    >
                      ⚡
                    </span>
                    <div className="space-y-0.5">
                      <span className="block font-bold text-text">
                        Currently in Progress
                      </span>
                      <span className="leading-relaxed text-muted">
                        Undergoing active engineering and validation in staging environments.
                      </span>
                    </div>
                  </div>
                )}

                {isConfidential && (
                  <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 font-mono text-xs text-amber-900 dark:text-amber-200">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div className="space-y-0.5">
                      <span className="block font-bold">
                        Proprietary / Work Project Policy
                      </span>
                      <span className="leading-relaxed">
                        Client names, production endpoints, and credentials are sanitized.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </header>

          {/* Main Story & Editorial Case Study */}
          <div className="space-y-8">
            {/* Compact One-Line Highlights Strip */}
            {project.highlights.length > 0 && (
              <section aria-labelledby="highlights-heading">
                <h2
                  id="highlights-heading"
                  className="mb-3 font-mono text-[11px] font-bold uppercase tracking-wider text-accent"
                >
                  {isRDS ? "Key Milestones" : "Key Highlights"}
                </h2>
                <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {getCompactHighlights(project.slug, project.highlights).map(
                    (hl, idx) => (
                      <li
                        key={idx}
                        className="flex flex-col gap-1 border-l-2 border-accent/40 pl-3"
                      >
                        <span className="font-mono text-[10px] text-muted">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="text-left! text-sm font-medium leading-snug text-text hyphens-none!">
                          {hl}
                        </span>
                      </li>
                    )
                  )}
                </ul>
              </section>
            )}

            {/* Open Editorial Case Study */}
            <div className="min-w-0 space-y-8 border-t border-border/70 pt-8">
              {showContextBlock && (
                <section id="context" className="scroll-mt-24 space-y-2">
                  <h2 className="border-b border-border/60 pb-2 text-xl font-bold text-text sm:text-2xl">
                    {isRDS
                      ? "Joining Real Dev Squad & 5:00 AM Standup Culture"
                      : "Overview"}
                  </h2>
                  <p className="text-left! text-[15px] leading-relaxed text-muted hyphens-none! sm:text-base">
                    {project.description}
                  </p>
                </section>
              )}

              {mdxContent && (
                <section className="min-w-0">
                  <ModernBlogRenderer
                    content={mdxContent}
                    slug={project.slug}
                    leftAlign
                  />
                </section>
              )}

              {project.outcome && (
                <section
                  id="takeaways"
                  className="scroll-mt-24 space-y-2 rounded-xl border border-border border-l-4 border-l-accent bg-surface-2/40 p-5 sm:p-6"
                >
                  <h2 className="text-lg font-bold text-text sm:text-xl">
                    {isRDS
                      ? "What I Learned & Engineering Takeaways"
                      : "Engineering Outcome & Takeaways"}
                  </h2>
                  <p className="text-left! text-sm leading-relaxed text-muted hyphens-none! sm:text-[15px]">
                    {project.outcome}
                  </p>
                </section>
              )}
            </div>
          </div>

          {/* Upgraded Prev / Next Project Navigation Cards */}
          <nav
            aria-label="Project navigation"
            className="mt-16 border-t border-border pt-8"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {prevProject ? (
                <Link
                  href={`/projects/${prevProject.slug}`}
                  className="group flex items-center gap-3.5 rounded-xl border border-border bg-surface p-4 text-left shadow-xs transition-colors hover:border-accent/60 hover:bg-surface-2/50"
                >
                  {prevProject.icon && (
                    <Image
                      src={prevProject.icon}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized={prevProject.icon.endsWith(".svg")}
                      className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center gap-1 font-mono text-[11px] text-muted transition-colors group-hover:text-accent">
                      <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                      <span>Previous Project</span>
                    </span>
                    <span className="mt-0.5 block truncate text-sm font-bold text-text group-hover:text-accent">
                      {prevProject.title}
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextProject ? (
                <Link
                  href={`/projects/${nextProject.slug}`}
                  className="group flex items-center justify-end gap-3.5 rounded-xl border border-border bg-surface p-4 text-right shadow-xs transition-colors hover:border-accent/60 hover:bg-surface-2/50"
                >
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center justify-end gap-1 font-mono text-[11px] text-muted transition-colors group-hover:text-accent">
                      <span>Next Project</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                    <span className="mt-0.5 block truncate text-sm font-bold text-text group-hover:text-accent">
                      {nextProject.title}
                    </span>
                  </div>
                  {nextProject.icon && (
                    <Image
                      src={nextProject.icon}
                      alt=""
                      width={40}
                      height={40}
                      unoptimized={nextProject.icon.endsWith(".svg")}
                      className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
                    />
                  )}
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}
            </div>

            <div className="mt-6 text-center">
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2 text-xs font-semibold text-text shadow-xs transition-colors hover:border-accent hover:text-accent"
              >
                <span>Explore all {allProjects.length} projects</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </nav>
        </div>
      </article>
    </>
  );
}
