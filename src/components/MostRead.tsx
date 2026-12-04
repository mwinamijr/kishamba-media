import Link from "next/link";
import type { Article } from "@/types/api";
import { articleUrl } from "@/lib/format";

// Numbered "Zinazosomwa Zaidi" list — fed by GET /articles?sort=popular,
// which ranks by real reader views (see ViewTracker).
export default function MostRead({ articles, title = "Zinazosomwa Zaidi" }: { articles: Article[]; title?: string }) {
  if (articles.length === 0) return null;
  return (
    <section aria-labelledby="most-read-heading" className="border-t-4 border-ink pt-2">
      <h2 id="most-read-heading" className="mb-3 font-serif text-xl font-bold text-ink">
        {title}
      </h2>
      <ol className="flex flex-col">
        {articles.map((a, i) => (
          <li key={a.id} className="flex gap-3 border-t border-secondary-50 py-3 first:border-t-0 first:pt-0">
            <span className="w-8 shrink-0 font-serif text-3xl font-bold leading-none text-primary-500">{i + 1}</span>
            <Link href={articleUrl(a)} className="font-serif text-[15px] font-semibold leading-snug text-ink hover:text-primary-600">
              {a.headline}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
