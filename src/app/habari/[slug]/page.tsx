import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import {
  getArticleBySlug,
  getCorrections,
  getLiveUpdates,
  getPublishedArticlesSafe,
} from "@/lib/server-api";
import { Kicker } from "@/components/ArticleCard";
import ArticleCard from "@/components/ArticleCard";
import ArticleBody, { VideoEmbed } from "@/components/ArticleBody";
import CoverImage from "@/components/CoverImage";
import CommentsSection from "@/components/CommentsSection";
import AdSlot from "@/components/AdSlot";
import LiveBlog from "@/components/LiveBlog";
import MostRead from "@/components/MostRead";
import ShareButtons from "@/components/ShareButtons";
import ViewTracker from "@/components/ViewTracker";
import PremiumGate from "@/components/PremiumGate";
import { JsonLd, PUBLISHER, breadcrumbJsonLd } from "@/lib/seo";
import { SITE_NAME, SITE_URL, articleUrl, authorName, formatDate, toEmbedUrl } from "@/lib/format";

export const revalidate = 30;

// Empty list + default dynamicParams = render on first request, then
// serve from the ISR cache (instead of rendering on every request).
export async function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ slug: string }>;
}

async function load(slug: string) {
  return getArticleBySlug(slug).catch(() => null);
}

// Slug-based article lookup with full SEO metadata: Open Graph, Twitter
// Card, canonical URL and (in the body) NewsArticle / LiveBlogPosting
// JSON-LD for Google News and social previews.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await load(slug);
  if (!article) return {};

  const image = article.coverImageUrl ?? undefined;
  const url = `${SITE_URL}${articleUrl(article)}`;
  return {
    title: article.headline,
    description: article.summary ?? undefined,
    alternates: { canonical: url },
    // Only override robots for retractions; otherwise inherit the site-wide
    // directives (large image previews etc.) from the root layout.
    ...(article.status === "RETRACTED" ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: article.headline,
      description: article.summary ?? undefined,
      type: "article",
      url,
      siteName: SITE_NAME,
      locale: "sw_TZ",
      publishedTime: article.publishedAt ?? undefined,
      modifiedTime: article.updatedAt,
      section: article.category.name,
      tags: article.tags.map((t) => t.name),
      authors: [authorName(article.reportedBy)],
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: article.headline,
      description: article.summary ?? undefined,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await load(slug);
  if (!article) notFound();

  const isRetracted = article.status === "RETRACTED";
  const isLive = article.type === "LIVE";
  const url = `${SITE_URL}${articleUrl(article)}`;
  const videoSrc = article.type === "VIDEO" ? toEmbedUrl(article.videoUrl) : null;

  const [corrections, liveUpdates, related, popular] = await Promise.all([
    article.status === "CORRECTED" || isRetracted ? getCorrections(article.id) : Promise.resolve([]),
    isLive ? getLiveUpdates(article.id) : Promise.resolve([]),
    getPublishedArticlesSafe({ category: article.category.slug, exclude: article.id, pageSize: 4 }),
    getPublishedArticlesSafe({ sort: "popular", days: 7, pageSize: 6 }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": isLive ? "LiveBlogPosting" : article.type === "OPINION" ? "OpinionNewsArticle" : "NewsArticle",
    headline: article.headline,
    description: article.summary ?? undefined,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    mainEntityOfPage: url,
    articleSection: article.category.name,
    keywords: article.tags.map((t) => t.name).join(", ") || undefined,
    inLanguage: "sw",
    author: [{ "@type": "Person", name: authorName(article.reportedBy), url: `${SITE_URL}/mwandishi/${article.reportedBy.username}` }],
    publisher: PUBLISHER,
    image: article.coverImageUrl ? [article.coverImageUrl] : undefined,
    // Members-only stories: tells Google the hidden part is a paywall,
    // not cloaking (structured data for subscription content).
    ...(article.isPremium
      ? { isAccessibleForFree: false, hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".paywall" } }
      : {}),
    ...(article.type === "VIDEO" && article.videoUrl
      ? { video: { "@type": "VideoObject", name: article.headline, description: article.summary || article.headline, thumbnailUrl: article.coverImageUrl, uploadDate: article.publishedAt, embedUrl: videoSrc ?? undefined } }
      : {}),
    ...(isLive
      ? {
          coverageStartTime: article.publishedAt,
          liveBlogUpdate: liveUpdates.slice(0, 10).map((u) => ({
            "@type": "BlogPosting",
            headline: u.title || article.headline,
            articleBody: u.body,
            datePublished: u.createdAt,
          })),
        }
      : {}),
  };

  return (
    <div className="grid gap-10 lg:grid-cols-3">
      <article className="min-w-0 lg:col-span-2">
        <JsonLd data={[jsonLd, breadcrumbJsonLd([{ name: article.category.name, url: `${SITE_URL}/${article.category.slug}` }, { name: article.headline, url }])]} />
        {!isRetracted && <ViewTracker articleId={article.id} />}

        <nav aria-label="Njia" className="mb-3 text-xs text-secondary-500">
          <Link href="/" className="hover:text-primary-600">
            Nyumbani
          </Link>{" "}
          ›{" "}
          <Link href={`/${article.category.slug}`} className="hover:text-primary-600">
            {article.category.name}
          </Link>
        </nav>

        <Kicker article={article} />
        <h1 className="mt-2 font-serif text-3xl font-bold leading-tight text-ink sm:text-[2.6rem] sm:leading-[1.15]">
          {article.headline}
        </h1>
        {article.summary && <p className="mt-4 font-serif text-xl leading-relaxed text-secondary-500">{article.summary}</p>}

        <div className="mt-5 flex flex-col gap-3 border-y border-secondary-50 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-secondary-500">
            <Link href={`/mwandishi/${article.reportedBy.username}`} className="font-semibold text-ink hover:text-primary-600">
              {authorName(article.reportedBy)}
            </Link>
            {article.dateline && ` · ${article.dateline}`}
            {article.publishedAt && (
              <>
                {" · "}
                <time dateTime={article.publishedAt}>{formatDate(article.publishedAt, true)}</time>
              </>
            )}
            {article.readingMinutes && !isLive ? ` · dakika ${article.readingMinutes} kusoma` : ""}
          </p>
          {!isRetracted && <ShareButtons url={url} title={article.headline} />}
        </div>

        {isRetracted && (
          <div role="alert" className="mt-6 rounded border-l-4 border-red-600 bg-red-50 px-4 py-4 text-sm text-red-900">
            <p className="font-bold">Habari hii imeondolewa.</p>
            {corrections[0] ? (
              <p className="mt-1">
                {corrections[0].correctionNote} <span className="text-red-800/70">({formatDate(corrections[0].createdAt)})</span>
              </p>
            ) : (
              <p className="mt-1">Kishamba Media imeondoa habari hii kwa mujibu wa sera yetu ya uhariri.</p>
            )}
          </div>
        )}

        {article.status === "CORRECTED" && (
          <div className="mt-6 rounded border-l-4 border-primary-500 bg-primary-50 px-4 py-3 text-sm text-primary-800">
            <p className="font-bold">Marekebisho</p>
            {corrections.length > 0 ? (
              <ul className="mt-1 flex flex-col gap-1">
                {corrections.map((c) => (
                  <li key={c.id}>
                    <span className="font-semibold">{formatDate(c.createdAt)}:</span> {c.correctionNote}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1">Habari hii imerekebishwa tangu ilipochapishwa kwa mara ya kwanza.</p>
            )}
          </div>
        )}

        {!isRetracted && (
          <>
            {videoSrc ? (
              <div className="mt-6">
                <VideoEmbed src={videoSrc} title={article.headline} />
              </div>
            ) : (
              article.coverImageUrl && (
                <figure className="mt-6">
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded">
                    <CoverImage src={article.coverImageUrl} alt={article.headline} priority sizes="(max-width: 1024px) 100vw, 860px" />
                  </div>
                  {article.featuredImageCaption && (
                    <figcaption className="mt-2 text-xs text-secondary-500">{article.featuredImageCaption}</figcaption>
                  )}
                </figure>
              )
            )}

            <div className="mt-8">
              <ArticleBody blocks={article.contentBlocks} />
              {/* .paywall is referenced by the article's JSON-LD (hasPart) */}
              {article.isLocked && (
                <div className="paywall">
                  <PremiumGate slug={article.slug} />
                </div>
              )}
            </div>

            {isLive && <LiveBlog articleId={article.id} initial={liveUpdates} />}
          </>
        )}

        {article.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {article.tags.map((t) => (
              <Link
                key={t.id}
                href={`/mada/${t.slug}`}
                className="rounded-full border border-secondary-50 px-3 py-1 text-xs font-medium text-secondary-500 hover:border-primary-500 hover:text-primary-600"
              >
                #{t.name}
              </Link>
            ))}
          </div>
        )}

        {article.sources.length > 0 && (
          <div className="mt-8 border-t border-secondary-50 pt-4 text-sm">
            <h2 className="font-semibold text-secondary-500">Vyanzo</h2>
            <ul className="mt-1 list-disc pl-5 text-secondary-500">
              {article.sources.map((s) => (
                <li key={s.id}>
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="hover:text-primary-600 hover:underline">
                      {s.label}
                    </a>
                  ) : (
                    s.label
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="my-8 flex justify-center">
          <AdSlot size="banner" label="Tangazo — Ndani ya habari" />
        </div>

        {related.data.length > 0 && (
          <section className="mt-4">
            <h2 className="mb-4 border-t-4 border-primary-500 pt-2 font-serif text-xl font-bold text-ink">
              Habari Zaidi: {article.category.name}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {related.data.map((a) => (
                <ArticleCard key={a.id} article={a} variant="compact" />
              ))}
            </div>
          </section>
        )}

        {!isRetracted && <CommentsSection articleId={article.id} />}
      </article>

      <aside className="flex flex-col gap-8 lg:sticky lg:top-4 lg:self-start">
        <MostRead articles={popular.data.filter((a) => a.id !== article.id).slice(0, 5)} />
        <div className="flex justify-center">
          <AdSlot size="rectangle" label="Tangazo — 300×250" />
        </div>
      </aside>
    </div>
  );
}
