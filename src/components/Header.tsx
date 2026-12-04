import Link from "next/link";
import { getCategories, getPublishedArticlesSafe } from "@/lib/server-api";
import { formatDate } from "@/lib/format";
import MobileNav from "./MobileNav";
import BrandLogo from "./BrandLogo";
import UserMenu from "./UserMenu";
import BreakingTicker from "./BreakingTicker";

// Categories are fetched from the API — adding a category in the CMS
// updates the site nav automatically, no code change needed.
// Two-row masthead (brand row + scrollable section row) like the big
// news sites, so a growing list of sections never overflows.
export default async function Header() {
  const [categories, breaking] = await Promise.all([
    getCategories(),
    getPublishedArticlesSafe({ breaking: true, pageSize: 6, days: 2 }),
  ]);
  // Only stories from the last 48h belong in a "breaking" strip.
  const freshBreaking = breaking.data.filter(
    (a) => a.publishedAt && Date.now() - new Date(a.publishedAt).getTime() < 48 * 3_600_000
  );

  return (
    <header className="relative bg-paper">
      <div className="border-b border-secondary-50">
        <div className="mx-auto flex max-w-container items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-4">
            <BrandLogo />
            <span className="hidden border-l border-secondary-50 pl-4 text-xs text-secondary-500 lg:block">
              {formatDate(new Date().toISOString())}
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm font-medium">
            <Link href="/tafuta" aria-label="Tafuta" className="hidden text-secondary-500 hover:text-primary-600 sm:block">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </Link>
            <UserMenu />
            <MobileNav categories={categories} />
          </div>
        </div>
      </div>

      <nav aria-label="Kategoria" className="hidden border-b-4 border-primary-500 bg-secondary-900 md:block">
        <ul className="no-scrollbar mx-auto flex max-w-container gap-1 overflow-x-auto px-4">
          <li>
            <Link href="/" className="block px-3 py-2.5 text-sm font-bold text-white hover:bg-primary-500">
              Nyumbani
            </Link>
          </li>
          <li>
            <Link href="/video" className="flex items-center gap-1.5 whitespace-nowrap px-3 py-2.5 text-sm font-bold text-white hover:bg-primary-500">
              <span className="inline-block h-2 w-2 rounded-full bg-primary-500" aria-hidden="true" /> Video
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/${c.slug}`}
                className="block whitespace-nowrap px-3 py-2.5 text-sm font-semibold text-white/85 hover:bg-primary-500 hover:text-white"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <BreakingTicker articles={freshBreaking} />
    </header>
  );
}
