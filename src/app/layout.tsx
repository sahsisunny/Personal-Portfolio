import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Barlow, Newsreader, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { isFeatureEnabled } from "@/lib/data";
import { ConsentProvider } from "@/components/consent/consent-provider";
import { CookieConsentBanner } from "@/components/consent/cookie-consent-banner";
import { RideTransitionProvider } from "@/components/rides/ride-transition-provider";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F5F2" },
    { media: "(prefers-color-scheme: dark)", color: "#101B24" },
  ],
  width: "device-width",
  initialScale: 1,
};

const BASE_URL = "https://sunnysahsi.com";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  applicationName: "Sunny Sahsi Portfolio",
  category: "technology",
  title: {
    default: "Sunny Sahsi | Full Stack & Systems Engineer",
    template: "%s | Sunny Sahsi",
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
    "Zero-Trust Architecture",
    "India",
  ],
  authors: [{ name: "Sunny Sahsi", url: BASE_URL }],
  creator: "Sunny Sahsi",
  publisher: "Sunny Sahsi",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    title: "Sunny Sahsi | Full Stack & Systems Engineer",
    description:
      "Sunny Sahsi is a Full Stack & Systems Engineer building scalable web apps with Next.js, high-performance Go backends, and enterprise AI agent orchestration platforms.",
    siteName: "Sunny Sahsi Portfolio",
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
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  },
};

// Global WebSite & Person JSON-LD Schemas (AEO / Knowledge Graph)
const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${BASE_URL}/#website`,
  name: "Sunny Sahsi Portfolio",
  url: BASE_URL,
  description:
    "Engineering portfolio, technical writing, and solo motorcycle touring logbook of Sunny Sahsi, Full Stack & Systems Engineer.",
  author: {
    "@id": `${BASE_URL}/#person`,
  },
  publisher: {
    "@id": `${BASE_URL}/#person`,
  },
  inLanguage: "en-IN",
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${BASE_URL}/#person`,
  name: "Sunny Sahsi",
  givenName: "Sunny",
  familyName: "Sahsi",
  jobTitle: "Associate Full Stack Developer",
  description:
    "Full Stack & Systems Engineer specializing in Next.js, Go microservices, and enterprise AI agent orchestration platforms.",
  worksFor: {
    "@type": "Organization",
    name: "Fountane Inc.",
    url: "https://fountane.com",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Patna University",
  },
  address: {
    "@type": "PostalAddress",
    addressCountry: "IN",
  },
  url: BASE_URL,
  image: `${BASE_URL}/og/default.png`,
  sameAs: [
    "https://www.linkedin.com/in/sahsisunny/",
    "https://github.com/sahsisunny",
    "https://twitter.com/sahsisunny",
    "https://peerlist.io/sahsisunny",
  ],
  knowsAbout: [
    "Go (Golang)",
    "Next.js",
    "React",
    "TypeScript",
    "AI Chatbot Agents",
    "Model Context Protocol (MCP)",
    "Zero-Trust Architecture",
    "PostgreSQL",
    "Fastify",
    "Tailwind CSS",
    "Motorcycle Touring across India",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieConsentEnabled = isFeatureEnabled("cookieConsent");

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${barlowCondensed.variable} ${barlow.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Sunny Sahsi Articles & Notes"
          href="/rss.xml"
        />
        <link rel="author" href="/llms.txt" type="text/plain" />
        {/* Global Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-bg text-text antialiased selection:bg-accent selection:text-accent-contrast">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-accent focus:text-accent-contrast focus:rounded-md focus:shadow-lg"
        >
          Skip to content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange={false}
        >
          <ConsentProvider enabled={cookieConsentEnabled}>
            <RideTransitionProvider>{children}</RideTransitionProvider>
            <CookieConsentBanner />
          </ConsentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
