import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoverLetterView } from "@/components/cover-letter/cover-letter-view";
import {
  getPerson,
  getSocials,
  getCoverLetter,
  isFeatureEnabled,
} from "@/lib/data";

export const dynamic = "force-dynamic";

const BASE_URL = "https://sunnysahsi.com";

export const metadata: Metadata = {
  title: "Cover Letter",
  description:
    "Professional engineering cover letter of Sunny Sahsi: Full Stack & Systems Engineer specializing in Next.js, Go, and enterprise AI agent orchestration.",
  keywords: [
    "Sunny Sahsi Cover Letter",
    "Full Stack Engineer",
    "Systems Engineer",
    "Go Backend Developer",
    "Next.js Engineer",
  ],
  alternates: {
    canonical: `${BASE_URL}/cover-letter`,
  },
  openGraph: {
    type: "article",
    locale: "en_IN",
    url: `${BASE_URL}/cover-letter`,
    siteName: "Sunny Sahsi Portfolio",
    title: "Cover Letter | Sunny Sahsi",
    description:
      "Professional engineering cover letter of Sunny Sahsi: Full Stack & Systems Engineer.",
    images: [
      {
        url: "/og/default.png",
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Cover Letter | Sunny Sahsi",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cover Letter | Sunny Sahsi",
    description:
      "Professional engineering cover letter of Sunny Sahsi: Full Stack & Systems Engineer.",
    creator: "@sahsisunny",
    site: "@sahsisunny",
    images: ["/og/default.png"],
  },
};

export default async function CoverLetterPage({
  searchParams,
}: {
  searchParams?: Promise<{ theme?: string }>;
}) {
  if (!isFeatureEnabled("coverLetter")) {
    notFound();
  }

  const resolvedParams = searchParams ? await searchParams : undefined;
  const initialTheme = resolvedParams?.theme === "dark" ? "dark" : "light";

  const person = getPerson();
  const socials = getSocials();
  const coverLetter = getCoverLetter();

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
      { "@type": "ListItem", position: 2, name: "Cover Letter", item: `${BASE_URL}/cover-letter` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd) }}
      />
      <CoverLetterView
        key={initialTheme}
        initialTheme={initialTheme}
        person={person}
        socials={socials}
        coverLetter={coverLetter}
      />
    </>
  );
}

