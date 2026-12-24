import type { Metadata } from "next";
import {
  getPerson,
  getSocials,
  getStats,
  getNow,
  getExperiences,
  getSkills,
  getFeaturedProjects,
  getProjects,
  getRidesSection,
  getContact,
  getFeatureFlags,
} from "@/lib/data";
import { getAllBlogPosts } from "@/lib/mdx";
import { HeroSection } from "@/components/home/hero-section";
import { NowSection } from "@/components/home/now-section";
import { AboutSection } from "@/components/home/about-section";
import { ExperienceSection } from "@/components/home/experience-section";
import { SkillsSection } from "@/components/home/skills-section";
import { FeaturedProjectsSection } from "@/components/home/featured-projects-section";
import { LatestWritingSection } from "@/components/home/latest-writing-section";
import { RidesTeaserSection } from "@/components/home/rides-teaser-section";
import { ContactSection } from "@/components/home/contact-section";

const BASE_URL = "https://sunnysahsi.com";

export const metadata: Metadata = {
  title: {
    absolute: "Sunny Sahsi | Full Stack & Systems Engineer",
  },
  description:
    "Sunny Sahsi is a Full Stack & Systems Engineer building scalable web apps with Next.js, high-performance Go backends, and enterprise AI agent orchestration platforms.",
  keywords: [
    "Sunny Sahsi",
    "Full Stack Engineer",
    "Systems Engineer",
    "Go Developer",
    "Golang Microservices",
    "Next.js",
    "TypeScript",
    "AI Agent Orchestrator",
    "Model Context Protocol",
    "MCP",
    "India",
  ],
  alternates: {
    canonical: BASE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    siteName: "Sunny Sahsi Portfolio",
    title: "Sunny Sahsi | Full Stack & Systems Engineer",
    description:
      "Sunny Sahsi is a Full Stack & Systems Engineer building scalable web apps with Next.js, high-performance Go backends, and enterprise AI agent orchestration platforms.",
    images: [
      {
        url: "/og/default.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Sunny Sahsi - Full Stack & Systems Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sunny Sahsi | Full Stack & Systems Engineer",
    description:
      "Sunny Sahsi is a Full Stack & Systems Engineer building scalable web apps with Next.js, high-performance Go backends, and enterprise AI agent orchestration platforms.",
    creator: "@sahsisunny",
    site: "@sahsisunny",
    images: ["/og/default.png"],
  },
};

export default function HomePage() {
  const person = getPerson();
  const socials = getSocials();
  const stats = getStats();
  const now = getNow();
  const experience = getExperiences();
  const skills = getSkills();
  const featuredProjects = getFeaturedProjects();
  const allProjects = getProjects();
  const totalProjectsCount = allProjects.length;
  const showcasePriority = ["foldermint", "care-ring", "real-dev-squad", "dewey"];
  const featuredIds = new Set(featuredProjects.map((p) => p.id));
  const prioritizedExtras = showcasePriority
    .map((slug) =>
      allProjects.find((p) => p.slug === slug && !featuredIds.has(p.id))
    )
    .filter((p): p is (typeof allProjects)[number] => Boolean(p));
  const remainingExtras = allProjects.filter(
    (p) => !featuredIds.has(p.id) && !showcasePriority.includes(p.slug)
  );
  const showcaseProjects = [
    ...featuredProjects,
    ...prioritizedExtras,
    ...remainingExtras,
  ].slice(0, 8);
  const blogPosts = getAllBlogPosts(false);
  const rides = getRidesSection();
  const contact = getContact();
  const features = getFeatureFlags();

  const profilePageJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${BASE_URL}/#profilepage`,
    url: BASE_URL,
    name: "Sunny Sahsi | Full Stack & Systems Engineer",
    description:
      "Sunny Sahsi is a Full Stack & Systems Engineer building scalable web apps with Next.js, high-performance Go backends, and enterprise AI agent orchestration platforms.",
    inLanguage: "en-IN",
    isPartOf: { "@id": `${BASE_URL}/#website` },
    mainEntity: { "@id": `${BASE_URL}/#person` },
    hasPart: featuredProjects.map((p) => ({
      "@type": "SoftwareApplication",
      name: p.title,
      url: `${BASE_URL}/projects/${p.slug}`,
    })),
  };

  return (
    <>
      {/* Schema.org ProfilePage JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(profilePageJsonLd),
        }}
      />

      <HeroSection person={person} socials={socials} features={features} />
      {features.projects && (
        <FeaturedProjectsSection
          projects={showcaseProjects}
          totalCount={totalProjectsCount}
        />
      )}
      {features.experience && <ExperienceSection experience={experience} />}
      {features.blog && <LatestWritingSection posts={blogPosts} />}
      {features.skills && <SkillsSection skills={skills} />}
      {features.now && <NowSection now={now} />}
      <AboutSection person={person} stats={features.stats ? stats : []} />
      {features.rides && <RidesTeaserSection ridesData={rides} />}
      {features.contact && (
        <ContactSection
          email={contact.email}
          heading={contact.heading}
          subheading={contact.subheading}
          socials={socials}
        />
      )}
    </>
  );
}

