import Link from "next/link";
import type { Article } from "@/types/api";
import { articleUrl } from "@/lib/format";

// Yellow "Habari Mpya" strip under the header — the one place the
// breaking accent colour is used (see tailwind.config.ts).
export default function BreakingTicker({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;
  return (
    <div className="bg-breaking">
      <div className="mx-auto flex max-w-container items-center gap-3 overflow-hidden px-4 py-2">
        <span className="shrink-0 bg-white px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-primary-600">
          Habari Mpya
        </span>
        <div className="ticker-mask min-w-0 flex-1 overflow-hidden">
          <ul className="ticker-track flex w-max gap-10 whitespace-nowrap text-sm font-semibold text-white">
            {[...articles, ...articles].map((a, i) => (
              <li key={`${a.id}-${i}`} aria-hidden={i >= articles.length}>
                <Link href={articleUrl(a)} className="hover:underline" tabIndex={i >= articles.length ? -1 : 0}>
                  {a.headline}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
