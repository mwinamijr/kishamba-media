import { getPublishedArticlesSafe } from "@/lib/server-api";
import { SITE_NAME, SITE_URL, articleUrl } from "@/lib/format";

export const revalidate = 300;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const TWO_DAYS = 48 * 60 * 60 * 1000;

// Google News sitemap — /news-sitemap.xml. Lists only stories from the
// last 48 hours (Google's rule; max 1,000), so newly published stories are
// found in minutes. Submit it in Search Console and the Publisher Center.
export async function GET() {
  const pages = await Promise.all([1, 2, 3, 4].map((page) => getPublishedArticlesSafe({ page, pageSize: 50, days: 2 }, 300)));
  const cutoff = Date.now() - TWO_DAYS;
  const articles = pages
    .flatMap((p) => p.data)
    .filter((a) => a.publishedAt && new Date(a.publishedAt).getTime() >= cutoff)
    .slice(0, 1000);

  const urls = articles
    .map(
      (a) => `  <url>
    <loc>${SITE_URL}${articleUrl(a)}</loc>
    <news:news>
      <news:publication><news:name>${esc(SITE_NAME)}</news:name><news:language>sw</news:language></news:publication>
      <news:publication_date>${new Date(a.publishedAt!).toISOString()}</news:publication_date>
      <news:title>${esc(a.headline)}</news:title>${a.tags?.length ? `\n      <news:keywords>${esc(a.tags.map((t) => t.name).join(", "))}</news:keywords>` : ""}
    </news:news>${a.coverImageUrl ? `\n    <image:image><image:loc>${esc(a.coverImageUrl)}</image:loc></image:image>` : ""}
  </url>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" } });
}
