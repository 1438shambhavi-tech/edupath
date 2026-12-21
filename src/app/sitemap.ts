import type { MetadataRoute } from "next";
import { getCollegesRaw } from "@/lib/data/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://priorityacadamybengaluru.vercel.app";

  const colleges = await getCollegesRaw();
  const staticRoutes = [
    "",
    "/about",
    "/colleges",
    "/admissions",
    "/courses",
    "/fees",
    "/compare",
    "/contact",
    "/login",
    "/register",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1.0 : 0.8,
  }));

  for (const col of colleges) {
    entries.push({
      url: `${baseUrl}/colleges/${col.slug}`,
      lastModified: new Date(col.updated_at),
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  return entries;
}
