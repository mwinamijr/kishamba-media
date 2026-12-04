import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import { getAuthor, getPublishedArticles } from "@/lib/server-api";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import { authorName } from "@/lib/format";

export const revalidate = 300;


interface Props {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ page?: string }>;
}

const ROLE_LABELS: Record<string, string> = {
  EDITOR_IN_CHIEF: "Mhariri Mkuu",
  MANAGING_EDITOR: "Mhariri Msimamizi",
  SECTION_EDITOR: "Mhariri wa Sehemu",
  COPY_EDITOR: "Msahihishaji",
  REPORTER: "Mwandishi wa Habari",
  CONTRIBUTOR: "Mchangiaji",
  PHOTOJOURNALIST: "Mpiga Picha",
  ADMIN: "Kishamba Media",
  SUPER_ADMIN: "Kishamba Media",
};

// Byline pages — E-E-A-T signal for Google News, and readers can follow a
// journalist's work.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const author = await getAuthor(username).catch(() => null);
  return author ? { title: authorName(author), description: author.bio ?? undefined } : {};
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { username } = await params;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const author = await getAuthor(username).catch(() => null);
  if (!author) notFound();
  const result = await getPublishedArticles({ author: username, page, pageSize: 12 });

  return (
    <div>
      <header className="flex items-center gap-5 border-b border-secondary-50 pb-6">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-primary-100">
          {author.profilePicUrl ? (
            <Image src={author.profilePicUrl} alt="" fill className="object-cover" sizes="80px" unoptimized />
          ) : (
            <span className="flex h-full w-full items-center justify-center font-serif text-3xl font-bold text-primary-600">
              {authorName(author).charAt(0)}
            </span>
          )}
        </div>
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">{authorName(author)}</h1>
          <p className="text-sm font-semibold text-primary-600">{ROLE_LABELS[author.role] ?? ""}</p>
          {author.bio && <p className="mt-2 max-w-2xl text-sm text-secondary-500">{author.bio}</p>}
          <p className="mt-1 text-xs text-secondary-500">Habari {author.articleCount} zilizochapishwa</p>
        </div>
      </header>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {result.data.map((a) => (
          <ArticleCard key={a.id} article={a} showSummary />
        ))}
      </div>
      <Pagination page={result.page} totalPages={result.totalPages} basePath={`/mwandishi/${username}`} />
    </div>
  );
}
