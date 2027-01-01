import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://www.sapienzasystems.com/", changeFrequency: "monthly", priority: 1 },
    { url: "https://www.sapienzasystems.com/council", changeFrequency: "monthly", priority: 0.7 },
    { url: "https://www.sapienzasystems.com/bartender-trainer/index.html", changeFrequency: "monthly", priority: 0.7 },
  ];
}
