import type { MetadataRoute } from "next";
import { getProjects, getRides, isFeatureEnabled } from "@/lib/data";
import { getAllBlogPosts } from "@/lib/mdx";

function absImage(baseUrl: string, src: string | undefined, fallback: string): string {
  const chosen = src && !src.endsWith(".svg") ? src : fallback;
  return chosen.startsWith("http") ? chosen : `${baseUrl}${chosen}`;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://sunnysahsi.com";
  const now = new Date();
  const projects = isFeatureEnabled("projects") ? getProjects() : [];
  const rides = isFeatureEnabled("rides") ? getRides() : [];
  const blogPosts = isFeatureEnabled("blog") ? getAllBlogPosts(false) : [];

  const rawStatic = [
    {
      route: "",
      priority: 1.0,
      freq: "weekly" as const,
      enabled: true,
      images: [`${baseUrl}/og/default.png`],
    },
    {
      route: "/blog",
      priority: 0.9,
      freq: "weekly" as const,
      enabled: isFeatureEnabled("blog"),
      images: [`${baseUrl}/og/default.png`],
    },
    {
      route: "/projects",
      priority: 0.9,
      freq: "monthly" as const,
      enabled: isFeatureEnabled("projects"),
      images: [`${baseUrl}/og/default.png`],
    },
    {
      route: "/rides",
      priority: 0.85,
      freq: "monthly" as const,
      enabled: isFeatureEnabled("rides"),
      images: [`${baseUrl}/og/rides.png`],
    },
    {
      route: "/rides/bike",
      priority: 0.75,
      freq: "monthly" as const,
      enabled: isFeatureEnabled("rides"),
      images: [`${baseUrl}/images/rides/meteor-350.webp`, `${baseUrl}/og/rides.png`],
    },
    {
      route: "/rides/gear",
      priority: 0.75,
      freq: "monthly" as const,
      enabled: isFeatureEnabled("rides"),
      images: [`${baseUrl}/og/rides.png`],
    },
    {
      route: "/rides/checklist",
      priority: 0.75,
      freq: "monthly" as const,
      enabled: isFeatureEnabled("rides"),
      images: [`${baseUrl}/og/rides.png`],
    },
    {
      route: "/resume",
      priority: 0.8,
      freq: "monthly" as const,
      enabled: isFeatureEnabled("resume"),
      images: [`${baseUrl}/og/default.png`],
    },
    {
      route: "/cover-letter",
      priority: 0.7,
      freq: "monthly" as const,
      enabled: isFeatureEnabled("coverLetter"),
      images: [`${baseUrl}/og/default.png`],
    },
  ];

  const staticRoutes: MetadataRoute.Sitemap = rawStatic
    .filter((item) => item.enabled)
    .map((item) => ({
      url: `${baseUrl}${item.route}`,
      lastModified: now,
      changeFrequency: item.freq,
      priority: item.priority,
      images: item.images,
    }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((p) => {
    const firstImg =
      p.images && p.images[0]
        ? typeof p.images[0] === "string"
          ? p.images[0]
          : p.images[0].src
        : undefined;
    return {
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: p.featured ? 0.85 : 0.75,
      images: [absImage(baseUrl, firstImg, "/og/default.png")],
    };
  });

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: new Date(b.frontmatter.updated || b.frontmatter.date),
    changeFrequency: "weekly" as const,
    priority: 0.85,
    images: [absImage(baseUrl, b.coverImage, "/og/default.png")],
  }));

  const rideRoutes: MetadataRoute.Sitemap = rides.map((r) => ({
    url: `${baseUrl}/rides/${r.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.75,
    images: [absImage(baseUrl, r.coverImage, "/og/rides.png")],
  }));

  return [...staticRoutes, ...blogRoutes, ...projectRoutes, ...rideRoutes];
}
