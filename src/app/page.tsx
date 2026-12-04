import Link from "next/link";
import type { Article } from "@/types/api";
import { getCategories, getPublishedArticlesSafe, getVideos } from "@/lib/server-api";
import VideoCard from "@/components/VideoCard";
import YoutubeSubscribe from "@/components/YoutubeSubscribe";
import ArticleCard from "@/components/ArticleCard";
import SectionHeader from "@/components/SectionHeader";
import MostRead from "@/components/MostRead";
import AdSlot from "@/components/AdSlot";
import NewsletterSignup from "@/components/NewsletterSignup";

export const metadata = {
  title: { absolute: "Kishamba Media — Habari, Michezo na Burudani" },
  description: "Habari za hivi punde kutoka Tanzania: Ligi Kuu, Simba na Yanga, siasa, biashara, burudani na video za Kishamba TV.",
  alternates: { canonical: "/" },
};

export const revalidate = 60; // ISR — regenerate this page in the background at most once a minute

const HOME_SECTIONS = 8; // category blocks below the fold

// Takes the first n articles not already shown elsewhere on the page, so
// no story appears twice (big news sites dedupe the same way).
function takeUnique(list: Article[], seen: Set<string>, n: number) {
  const out: Article[] = [];
  for (const a of list) {
    if (out.length >= n) break;
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    out.push(a);
  }
  return out;
}

export default async function HomePage() {
  const categories = await getCategories();
  const sectionCats = categories.slice(0, HOME_SECTIONS);

  const [channel, latest, featured, popular, opinion, media, live, ...sections] = await Promise.all([
    getVideos(1, 5),
    getPublishedArticlesSafe({ pageSize: 30 }),
    getPublishedArticlesSafe({ featured: true, pageSize: 6 }),
    getPublishedArticlesSafe({ sort: "popular", days: 7, pageSize: 8 }),
    getPublishedArticlesSafe({ type: ["OPINION", "ANALYSIS"], pageSize: 4 }),
    getPublishedArticlesSafe({ type: ["VIDEO", "GALLERY"], pageSize: 4 }),
    getPublishedArticlesSafe({ type: "LIVE", pageSize: 1 }),
    ...sectionCats.map((c) => getPublishedArticlesSafe({ category: c.slug, pageSize: 8 })),
  ]);

  const seen = new Set<string>();
  // Lead: a running live blog beats everything, then the editor's pick,
  // then breaking, then simply the latest story.
  const leadPool = [...live.data, ...featured.data, ...latest.data.filter((a) => a.isBreaking), ...latest.data];
  const [lead] = takeUnique(leadPool, seen, 1);
  const topSide = takeUnique([...featured.data, ...latest.data], seen, 4);
  const topRow = takeUnique(latest.data, seen, 4);
  const opinionItems = takeUnique(opinion.data, seen, 4);
  const mediaItems = takeUnique(media.data, seen, 4);
  const latestList = takeUnique(latest.data, seen, 8);

  if (!lead) {
    return (
      <div className="py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-ink">Kishamba Media</h1>
        <p className="mt-3 text-secondary-500">Hakuna habari zilizochapishwa bado. Rudi tena hivi punde.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-12">
      <h1 className="sr-only">Kishamba Media — Habari za Hivi Karibuni</h1>

      {/* Top stories */}
      <section aria-label="Habari kuu" className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ArticleCard article={lead} variant="overlay" priority />
        </div>
        <div className="flex flex-col gap-5">
          {topSide.map((a, i) => (
            <ArticleCard key={a.id} article={a} variant={i === 0 ? "default" : "compact"} priority={i === 0} />
          ))}
        </div>
      </section>

      {topRow.length > 0 && (
        <section aria-label="Habari zaidi" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {topRow.map((a) => (
            <ArticleCard key={a.id} article={a} />
          ))}
        </section>
      )}

      <div className="flex justify-center">
        <AdSlot size="leaderboard" label="Tangazo — 728×90" />
      </div>

      {/* Latest + sidebar */}
      <div className="grid gap-10 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <SectionHeader title="Habari za Hivi Karibuni" href="/habari" />
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {latestList.map((a) => (
              <ArticleCard key={a.id} article={a} variant="compact" />
            ))}
          </div>
        </section>
        <aside className="flex flex-col gap-8">
          <MostRead articles={popular.data.slice(0, 6)} />
          <div className="flex justify-center">
            <AdSlot size="rectangle" label="Tangazo — 300×250" />
          </div>
        </aside>
      </div>

      {/* Kishamba TV — latest uploads from the YouTube channel */}
      {channel.data.length > 0 && (
        <section className="-mx-4 bg-secondary-900 px-4 py-8 sm:mx-0 sm:rounded-lg sm:px-6" aria-labelledby="tv-heading">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-t-4 border-primary-500 pt-2">
            <h2 id="tv-heading" className="font-sans text-xl font-black uppercase text-white">
              <Link href="/video" className="hover:text-primary-400">
                Kishamba <span className="text-primary-500">TV</span>
              </Link>
            </h2>
            <div className="flex items-center gap-4">
              <Link href="/video" className="text-sm font-semibold text-white/80 hover:text-white">
                Video zote ›
              </Link>
              <YoutubeSubscribe compact />
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <VideoCard video={channel.data[0]} dark large />
            <div className="grid grid-cols-2 gap-5">
              {channel.data.slice(1, 5).map((v) => (
                <VideoCard key={v.id} video={v} dark />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Photo galleries & video stories from the newsroom */}
      {mediaItems.length > 0 && (
        <section>
          <SectionHeader title="Picha na Habari za Video" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {mediaItems.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}

      {/* Opinion & analysis */}
      {opinionItems.length > 0 && (
        <section>
          <SectionHeader title="Maoni na Uchambuzi" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {opinionItems.map((a) => (
              <ArticleCard key={a.id} article={a} showSummary />
            ))}
          </div>
        </section>
      )}

      {/* Category sections */}
      <div className="grid gap-12 md:grid-cols-2">
        {sectionCats.map((cat, i) => {
          const items = takeUnique(sections[i]?.data ?? [], seen, 4);
          if (items.length === 0) return null;
          const [first, ...others] = items;
          return (
            <section key={cat.id}>
              <SectionHeader title={cat.name} href={`/${cat.slug}`} />
              <ArticleCard article={first} variant="featured" />
              <div className="mt-4 flex flex-col">
                {others.map((a) => (
                  <ArticleCard key={a.id} article={a} variant="text" />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="grid gap-6 rounded-lg border border-secondary-50 bg-white p-6 md:grid-cols-2 md:items-center">
        <NewsletterSignup />
        <p className="text-sm text-secondary-500">
          Tufuate pia kwenye WhatsApp Channel, Instagram na YouTube kwa habari za papo hapo.{" "}
          <Link href="/kuhusu" className="text-primary-600 hover:underline">
            Fahamu zaidi kuhusu sisi ›
          </Link>
        </p>
      </section>
    </div>
  );
}
