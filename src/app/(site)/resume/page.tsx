import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResumeView } from "@/components/resume/resume-view";
import {
  getPerson,
  getExperiences,
  getEducation,
  getSkills,
  getSocials,
  isFeatureEnabled,
} from "@/lib/data";

export const dynamic = "force-dynamic";

const BASE_URL = "https://sunnysahsi.com";

export const metadata: Metadata = {
  title: "Resume & Experience",
  description:
    "Curriculum Vitae and professional engineering resume of Sunny Sahsi: Full Stack & Systems Engineer specializing in Next.js, Go, and AI agent orchestration.",
  keywords: [
    "Sunny Sahsi Resume",
    "Full Stack Engineer CV",
    "Go Developer Resume",
    "Next.js Engineer",
    "Systems Engineer India",
  ],
  alternates: {
    canonical: `${BASE_URL}/resume`,
  },
  openGraph: {
    type: "profile",
    locale: "en_IN",
    url: `${BASE_URL}/resume`,
    siteName: "Sunny Sahsi Portfolio",
    title: "Resume & Experience | Sunny Sahsi",
    description:
      "Curriculum Vitae and professional engineering resume of Sunny Sahsi: Full Stack & Systems Engineer.",
    images: [
      {
        url: "/og/default.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Resume & Experience | Sunny Sahsi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resume & Experience | Sunny Sahsi",
    description:
      "Curriculum Vitae and professional engineering resume of Sunny Sahsi: Full Stack & Systems Engineer.",
    creator: "@sahsisunny",
    site: "@sahsisunny",
    images: ["/og/default.png"],
  },
};

export default async function ResumePage({
  searchParams,
}: {
  searchParams?: Promise<{ theme?: string }>;
}) {
  if (!isFeatureEnabled("resume")) {
    notFound();
  }

  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialTheme = resolvedParams?.theme === "dark" ? "dark" : "light";

  const person = getPerson();
  const experience = getExperiences().filter(
    (exp) => exp.id !== "smartinternz" && exp.company.toLowerCase() !== "smartinternz"
  );
  const education = getEducation();
  const skills = getSkills();
  const socials = getSocials();

  const resumeJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: "Resume & Experience | Sunny Sahsi",
    url: `${BASE_URL}/resume`,
    inLanguage: "en-IN",
    mainEntity: { "@id": `${BASE_URL}/#person` },
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Resume", item: `${BASE_URL}/resume` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(resumeJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      <ResumeView
        key={initialTheme}
        initialTheme={initialTheme}
        person={person}
        experience={experience}
        education={education}
        skills={skills}
        socials={socials}
      />
    </>
  );
}
