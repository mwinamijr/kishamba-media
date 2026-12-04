import type { MetadataRoute } from "next";
import { getCategories, getPublishedArticlesSafe, getTags, getVideos } from "@/lib/server-api";
import { SITE_URL, articleUrl } from "@/lib/format";

export const revalidate = 600;

// /sitemap.xml — sections, the latest 1,000 stories (with their images),
// Kishamba TV videos, author and topic pages, and the static pages.
// Fresh stories also go in /news-sitemap.xml for Google News.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, tags, videos, ...pages] = await Promise.all([
    getCategories(),
    getTags(),
    getVideos(1, 48),
    ...Array.from({ length: 20 }, (_, i) => getPublishedArticlesSafe({ page: i + 1, pageSize: 50 }, 600)),
  ]);
  const articles = pages.flatMap((p) => p.data);
  const authors = [...new Set(articles.map((a) => a.reportedBy.username))];
  const usedTags = tags.filter((t) => (t.articleCount ?? 1) > 0);
  const latest = articles[0]?.updatedAt;

  return [
    { url: SITE_URL, lastModified: latest, changeFrequency: "always", priority: 1 },
    ...categories.map((c) => ({ url: `${SITE_URL}/${c.slug}`, lastModified: latest, changeFrequency: "hourly" as const, priority: 0.8 })),
    ...articles.map((a) => ({
      url: `${SITE_URL}${articleUrl(a)}`,
      lastModified: a.updatedAt,
      changeFrequency: (a.type === "LIVE" ? "always" : "daily") as "always" | "daily",
      priority: a.isFeatured || a.isBreaking ? 0.7 : 0.6,
      images: a.coverImageUrl ? [a.coverImageUrl] : undefined,
    })),
    { url: `${SITE_URL}/video`, lastModified: videos.data[0]?.publishedAt, changeFrequency: "hourly", priority: 0.7 },
    ...videos.data.map((v) => ({
      url: `${SITE_URL}/video/${v.id}`,
      lastModified: v.publishedAt,
      changeFrequency: "weekly" as const,
      priority: 0.5,
      videos: [
        {
          title: v.title,
          thumbnail_loc: v.thumbnailUrl || `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
          description: (v.description || v.title).slice(0, 2000),
          player_loc: `https://www.youtube.com/embed/${v.id}`,
          publication_date: v.publishedAt,
        },
      ],
    })),
    ...authors.map((u) => ({ url: `${SITE_URL}/mwandishi/${u}`, changeFrequency: "weekly" as const, priority: 0.4 })),
    ...usedTags.map((t) => ({ url: `${SITE_URL}/mada/${t.slug}`, changeFrequency: "daily" as const, priority: 0.4 })),
    { url: `${SITE_URL}/uanachama`, priority: 0.4 },
    { url: `${SITE_URL}/matangazo`, priority: 0.3 },
    { url: `${SITE_URL}/kuhusu`, priority: 0.3 },
    { url: `${SITE_URL}/wasiliana-nasi`, priority: 0.3 },
  ];
}
