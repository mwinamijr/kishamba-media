import Link from "next/link";
import type { Article } from "@/types/api";
import { TYPE_LABELS, articleUrl, authorName, timeAgo } from "@/lib/format";
import CoverImage from "./CoverImage";

type Variant = "default" | "featured" | "compact" | "text" | "overlay";

interface ArticleCardProps {
  article: Article;
  variant?: Variant;
  priority?: boolean;
  showSummary?: boolean;
}

// Kicker above the headline: LIVE pulse, Breaking, format label
// (Uchambuzi/Maoni/…) or the section name — one line, like BBC/Al Jazeera.
export function Kicker({ article, light = false }: { article: Article; light?: boolean }) {
  if (article.type === "LIVE") {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-red-600">
        <span className="live-dot" aria-hidden="true" /> Mubashara
      </span>
    );
  }
  if (article.isPremium && !light) {
    return (
      <span className="inline-flex w-fit items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-secondary-900">
        <span className="rounded bg-secondary-900 px-1 text-white">★</span> Wanachama · {article.category.name}
      </span>
    );
  }
  if (article.isBreaking) {
    return <span className="w-fit self-start bg-breaking px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">Habari Mpya</span>;
  }
  const label = article.type !== "NEWS" ? TYPE_LABELS[article.type] : article.category.name;
  return (
    <span className={`text-[11px] font-bold uppercase tracking-wide ${light ? "text-primary-300" : "text-primary-600"}`}>
      {label}
    </span>
  );
}

function Meta({ article, light = false }: { article: Article; light?: boolean }) {
  return (
    <p className={`text-xs ${light ? "text-white/70" : "text-secondary-500"}`}>
      {timeAgo(article.publishedAt)}
      {article.type === "OPINION" && ` · ${authorName(article.reportedBy)}`}
      {article.type !== "OPINION" && article.type !== "LIVE" && article.category && ` · ${article.category.name}`}
    </p>
  );
}

function MediaIcon({ article }: { article: Article }) {
  if (article.type !== "VIDEO" && article.type !== "GALLERY") return null;
  return (
    <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded bg-black/70 px-2 py-1 text-[11px] font-semibold text-white">
      {article.type === "VIDEO" ? "▶ Video" : "▣ Picha"}
    </span>
  );
}

// Shared card used everywhere an article preview appears — home, category
// pages, related stories, search, tag and author pages.
export default function ArticleCard({ article, variant = "default", priority, showSummary }: ArticleCardProps) {
  const href = articleUrl(article);

  if (variant === "text") {
    return (
      <Link href={href} className="group block border-t border-secondary-50 py-3 first:border-t-0 first:pt-0">
        <Kicker article={article} />
        <h3 className="mt-1 font-serif text-[15px] font-semibold leading-snug text-ink group-hover:text-primary-600">
          {article.headline}
        </h3>
        <Meta article={article} />
      </Link>
    );
  }

  if (variant === "compact") {
    return (
      <Link href={href} className="group flex gap-3">
        <div className="relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded bg-secondary-50 sm:w-32">
          <CoverImage src={article.coverImageUrl} alt="" sizes="128px" />
          <MediaIcon article={article} />
        </div>
        <div className="flex min-w-0 flex-col gap-1">
          <Kicker article={article} />
          <h3 className="font-serif text-[15px] font-semibold leading-snug text-ink group-hover:text-primary-600">
            {article.headline}
          </h3>
          <Meta article={article} />
        </div>
      </Link>
    );
  }

  if (variant === "overlay") {
    return (
      <Link href={href} className="group relative block overflow-hidden rounded-md bg-secondary-900">
        <div className="relative aspect-[16/10] w-full">
          <CoverImage
            src={article.coverImageUrl}
            alt={article.headline}
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="opacity-90 transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 p-4 sm:p-6">
          <Kicker article={article} light />
          <h2 className="font-serif text-2xl font-bold leading-tight text-white sm:text-3xl">{article.headline}</h2>
          {article.summary && <p className="hidden max-w-2xl text-sm text-white/85 sm:block">{article.summary}</p>}
          <Meta article={article} light />
        </div>
      </Link>
    );
  }

  const isFeatured = variant === "featured";
  return (
    <Link href={href} className="group flex flex-col gap-2">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded bg-secondary-50">
        <CoverImage
          src={article.coverImageUrl}
          alt={article.headline}
          priority={priority}
          sizes={isFeatured ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 768px) 100vw, 25vw"}
          className="transition-transform duration-500 group-hover:scale-105"
        />
        <MediaIcon article={article} />
      </div>
      <Kicker article={article} />
      <h3
        className={`font-serif font-semibold leading-snug text-ink group-hover:text-primary-600 ${
          isFeatured ? "text-2xl" : "text-[17px]"
        }`}
      >
        {article.headline}
      </h3>
      {article.summary && (isFeatured || showSummary) && (
        <p className="line-clamp-3 text-sm text-secondary-500">{article.summary}</p>
      )}
      <Meta article={article} />
    </Link>
  );
}
