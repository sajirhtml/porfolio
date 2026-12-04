import type { MetadataRoute } from "next";
import { site } from "@content/site";
import { getAllPosts, getAllWork } from "@/lib/content/load";

export default function sitemap(): MetadataRoute.Sitemap {
  const abs = (p: string) => `${site.url}${p}`;
  return [
    { url: abs(""), changeFrequency: "monthly", priority: 1 },
    { url: abs("/work"), changeFrequency: "monthly", priority: 0.9 },
    { url: abs("/writing"), changeFrequency: "weekly", priority: 0.8 },
    { url: abs("/about"), changeFrequency: "yearly", priority: 0.7 },
    ...getAllWork().map((w) => ({ url: abs(`/work/${w.slug}`), priority: 0.8 })),
    ...getAllPosts().map((p) => ({ url: abs(`/writing/${p.slug}`), lastModified: p.data.date, priority: 0.6 })),
  ];
}
