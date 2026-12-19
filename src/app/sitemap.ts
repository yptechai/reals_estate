import type { MetadataRoute } from "next";
import { getDemoStore } from "@/shared/store/demo-store";
import { getEnv } from "@/shared/config/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const { appUrl } = getEnv();
  const base = appUrl.replace(/\/$/, "");
  const store = getDemoStore();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/search`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/micro-markets`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/calculators`, changeFrequency: "monthly", priority: 0.7 },
  ];

  const marketRoutes: MetadataRoute.Sitemap = store.microMarkets.map((mm) => ({
    url: `${base}/micro-markets/${mm.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const listingRoutes: MetadataRoute.Sitemap = store.listings
    .filter((l) => l.status === "PUBLISHED")
    .map((l) => ({
      url: `${base}/listings/${l.id}`,
      changeFrequency: "daily",
      priority: 0.7,
    }));

  return [...staticRoutes, ...marketRoutes, ...listingRoutes];
}
