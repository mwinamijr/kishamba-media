import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublishedArticles, getTags } from "@/lib/server-api";
import ArticleCard from "@/components/ArticleCard";
import SectionHeader from "@/components/SectionHeader";
import Pagination from "@/components/Pagination";

export const revalidate = 120;


interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

// Topic pages (/mada/<tag>) — every tag on an article links here.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tag = (await getTags()).find((t) => t.slug === slug);
  return tag ? { title: `Mada: ${tag.name}`, description: `Habari zote kuhusu ${tag.name}.` } : {};
}

export default async function TagPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const tag = (await getTags()).find((t) => t.slug === slug);
  if (!tag) notFound();

  const result = await getPublishedArticles({ tag: slug, page, pageSize: 18 });

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wide text-primary-600">Mada</p>
      <SectionHeader title={tag.name} as="h1" />
      {result.data.length === 0 ? (
        <p className="text-secondary-500">Hakuna habari kwenye mada hii bado.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {result.data.map((a) => (
            <ArticleCard key={a.id} article={a} showSummary />
          ))}
        </div>
      )}
      <Pagination page={result.page} totalPages={result.totalPages} basePath={`/mada/${slug}`} />
    </div>
  );
}
