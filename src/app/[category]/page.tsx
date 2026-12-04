import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCategories, getPublishedArticles, getPublishedArticlesSafe } from "@/lib/server-api";
import ArticleCard from "@/components/ArticleCard";
import SectionHeader from "@/components/SectionHeader";
import MostRead from "@/components/MostRead";
import Pagination from "@/components/Pagination";
import AdSlot from "@/components/AdSlot";
import { SITE_URL } from "@/lib/format";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const revalidate = 60;

// One data-driven category route. New categories created via the API
// (Category taxonomy in the backend) show up here automatically — no code
// change needed to add a section to the site.

// Next 15: params/searchParams are Promises and must be awaited — the old
// synchronous `params.category` access fails `next build` type-checking.
interface Props {
  params: Promise<{ category: string }>;
  searchParams: Promise<{ page?: string }>;
}

const PAGE_SIZE = 19; // 1 lead + 18 cards

// No generateStaticParams: the page reads ?page= (searchParams), which
// can't be combined with static generation (DYNAMIC_SERVER_USAGE 500).
// The API fetches underneath are still cached (revalidate), so rendering
// per request stays cheap.

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { category: slug } = await params;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  return {
    title: page > 1 ? `${category.name} — ukurasa ${page}` : category.name,
    description: category.description ?? `Habari za ${category.name} kutoka Kishamba Media.`,
    // Each page of a section is its own canonical (Google no longer uses
    // rel=prev/next) so older stories stay discoverable.
    alternates: { canonical: `${SITE_URL}/${category.slug}${page > 1 ? `?page=${page}` : ""}`, types: { "application/rss+xml": `${SITE_URL}/rss.xml?category=${category.slug}` } },
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category: slug } = await params;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const categories = await getCategories();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const [result, popular] = await Promise.all([
    getPublishedArticles({ category: category.slug, page, pageSize: PAGE_SIZE }),
    getPublishedArticlesSafe({ category: category.slug, sort: "popular", days: 30, pageSize: 5 }),
  ]);
  const articles = result.data;
  const [lead, ...rest] = articles;

  return (
    <div>
      <JsonLd data={breadcrumbJsonLd([{ name: category.name, url: `${SITE_URL}/${category.slug}` }])} />
      <SectionHeader title={category.name} as="h1" />
      {category.description && <p className="-mt-2 mb-6 text-sm text-secondary-500">{category.description}</p>}
      {articles.length === 0 ? (
        <p className="text-secondary-500">Hakuna habari bado katika sehemu hii.</p>
      ) : (
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {page === 1 && lead ? (
              <ArticleCard article={lead} variant="overlay" priority />
            ) : (
              lead && <ArticleCard article={lead} variant="featured" />
            )}
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              {rest.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
            <Pagination page={result.page} totalPages={result.totalPages} basePath={`/${category.slug}`} />
          </div>
          <aside className="flex flex-col gap-8">
            <MostRead articles={popular.data} title={`Zinazosomwa — ${category.name}`} />
            <div className="flex justify-center">
              <AdSlot size="rectangle" label="Tangazo — 300×250" />
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
