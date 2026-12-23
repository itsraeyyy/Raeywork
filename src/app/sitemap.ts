import type { MetadataRoute } from "next";
import { PROJECTS } from "@/lib/projects";
import { CLIENT_ENGAGEMENTS } from "@/lib/client-work";
import { getAllArticles } from "@/lib/writing";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://raey.work";
  const now = new Date();
  const articles = await getAllArticles();

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/projects",
    "/client-work",
    "/writing",
    "/about",
    "/contact",
  ].map((route) => ({
    url: `${base}${route}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));

  const projectRoutes: MetadataRoute.Sitemap = PROJECTS.map((p) => ({
    url: `${base}/projects/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const clientRoutes: MetadataRoute.Sitemap = CLIENT_ENGAGEMENTS.map((c) => ({
    url: `${base}/client-work/${c.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${base}/writing/${a.slug}`,
    lastModified: new Date(a.updatedAt || a.date),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes, ...clientRoutes, ...articleRoutes];
}
