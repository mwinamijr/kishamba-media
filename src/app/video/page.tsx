import type { Metadata } from "next";
import { getPublishedArticlesSafe, getVideos } from "@/lib/server-api";
import VideoCard from "@/components/VideoCard";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import YoutubeSubscribe from "@/components/YoutubeSubscribe";
import { VideoEmbed } from "@/components/ArticleBody";
import { displayTitle, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Video",
  description: "Video za habari, michezo na burudani kutoka Kishamba Media TV kwenye YouTube.",
};

interface Props {
  searchParams: Promise<{ page?: string }>;
}

// Kishamba Media TV — every upload on the YouTube channel appears here
// automatically (the API syncs the channel feed every 15 minutes).
export default async function VideoPage({ searchParams }: Props) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [videos, videoStories] = await Promise.all([
    getVideos(page, 13),
    page === 1 ? getPublishedArticlesSafe({ type: "VIDEO", pageSize: 4 }) : Promise.resolve(null),
  ]);
  const [lead, ...rest] = videos.data;

  return (
    <div className="flex flex-col gap-10">
      <header className="-mx-4 flex flex-col gap-4 bg-secondary-900 px-4 py-6 sm:mx-0 sm:flex-row sm:items-center sm:justify-between sm:rounded-lg sm:px-6">
        <div>
          <h1 className="font-sans text-3xl font-black uppercase text-white">
            Kishamba <span className="text-primary-500">TV</span>
          </h1>
          <p className="mt-1 text-sm text-white/70">Video za habari, michezo na burudani — moja kwa moja kutoka chaneli yetu ya YouTube.</p>
        </div>
        <YoutubeSubscribe />
      </header>

      {videos.data.length === 0 && <p className="text-secondary-500">Video zitaonekana hapa hivi punde.</p>}

      {page === 1 && lead && (
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <VideoEmbed src={`https://www.youtube-nocookie.com/embed/${lead.id}`} title={lead.title} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-primary-500">Video mpya</p>
            <h2 className="mt-1 font-serif text-2xl font-bold leading-snug text-ink">{displayTitle(lead.title)}</h2>
            <p className="mt-2 text-sm text-secondary-500">{formatDate(lead.publishedAt, true)}</p>
          </div>
        </section>
      )}

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {(page === 1 ? rest : videos.data).map((v) => (
          <VideoCard key={v.id} video={v} />
        ))}
      </section>
      <Pagination page={videos.page} totalPages={videos.totalPages} basePath="/video" />

      {videoStories && videoStories.data.length > 0 && (
        <section>
          <h2 className="mb-4 border-t-4 border-primary-500 pt-2 font-serif text-xl font-bold text-ink">Habari za Video</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {videoStories.data.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
