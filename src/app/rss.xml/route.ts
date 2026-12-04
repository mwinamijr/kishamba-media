import { getPublishedArticlesSafe } from "@/lib/server-api";
import { SITE_NAME, SITE_URL, articleUrl, authorName } from "@/lib/format";

export const revalidate = 300;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// RSS 2.0 feed — /rss.xml, or /rss.xml?category=michezo for one section.
// News aggregators (Google News, Feedly, Opera News…) and partner sites
// pull from this.
export async function GET(request: Request) {
  const category = new URL(request.url).searchParams.get("category") ?? undefined;
  const { data } = await getPublishedArticlesSafe({ category, pageSize: 50 }, 300);
  const items = data
    .map(
      (a) => `    <item>
      <title>${esc(a.headline)}</title>
      <link>${SITE_URL}${articleUrl(a)}</link>
      <guid isPermaLink="true">${SITE_URL}${articleUrl(a)}</guid>
      <description>${esc(a.summary ?? "")}</description>
      <category>${esc(a.category.name)}</category>
      <dc:creator>${esc(authorName(a.reportedBy))}</dc:creator>
      ${a.publishedAt ? `<pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>` : ""}
      ${a.coverImageUrl ? `<enclosure url="${esc(a.coverImageUrl)}" type="image/png" length="0" />` : ""}
    </item>`
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE_NAME)}${category ? ` — ${esc(category)}` : ""}</title>
    <link>${SITE_URL}</link>
    <description>Habari za kuaminika, kila siku.</description>
    <language>sw-TZ</language>
    <atom:link href="${SITE_URL}/rss.xml${category ? `?category=${esc(category)}` : ""}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
