import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sunny Sahsi | Full Stack & Systems Engineer",
    short_name: "Sunny Sahsi",
    description:
      "Engineering portfolio, technical writing, and solo motorcycle touring logbook of Sunny Sahsi.",
    start_url: "/",
    display: "standalone",
    background_color: "#101B24",
    theme_color: "#2E7C86",
    lang: "en-IN",
    categories: ["technology", "portfolio", "engineering", "travel"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
