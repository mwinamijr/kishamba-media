import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getVideo, getVideos } from "@/lib/server-api";
import { VideoEmbed } from "@/components/ArticleBody";
import VideoCard from "@/components/VideoCard";
import ShareButtons from "@/components/ShareButtons";
import YoutubeSubscribe from "@/components/YoutubeSubscribe";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { SITE_URL, displayTitle, formatDate } from "@/lib/format";

interface Props {
  params: Promise<{ id: string }>;
}

export const revalidate = 300;

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const video = await getVideo(id).catch(() => null);
  if (!video) return {};
  return {
    title: displayTitle(video.title),
    openGraph: { type: "video.other", images: video.thumbnailUrl ? [video.thumbnailUrl] : undefined, videos: [`https://www.youtube.com/watch?v=${video.id}`] },
  };
}

export default async function VideoDetailPage({ params }: Props) {
  const { id } = await params;
  const video = await getVideo(id).catch(() => null);
  if (!video) notFound();
  const more = (await getVideos(1, 9)).data.filter((v) => v.id !== video.id).slice(0, 8);
  const url = `${SITE_URL}/video/${video.id}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    thumbnailUrl: video.thumbnailUrl,
    uploadDate: video.publishedAt,
    embedUrl: `https://www.youtube.com/embed/${video.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${video.id}`,
  };

  return (
    <div className="grid gap-10 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <JsonLd data={[jsonLd, breadcrumbJsonLd([{ name: "Video", url: `${SITE_URL}/video` }, { name: displayTitle(video.title), url }])]} />
        <VideoEmbed src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1`} title={video.title} />
        <p className="mt-4 text-[11px] font-bold uppercase tracking-wide text-primary-500">Kishamba TV</p>
        <h1 className="mt-1 font-serif text-2xl font-bold leading-snug text-ink sm:text-3xl">{displayTitle(video.title)}</h1>
        <p className="mt-2 text-sm text-secondary-500">
          {formatDate(video.publishedAt, true)}
          {video.views != null && ` · watazamaji ${video.views.toLocaleString("en-US")}`}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-secondary-50 py-3">
          <ShareButtons url={url} title={displayTitle(video.title)} />
          <YoutubeSubscribe compact />
        </div>
      </div>
      <aside>
        <h2 className="mb-4 border-t-4 border-ink pt-2 font-serif text-xl font-bold text-ink">Video zaidi</h2>
        <div className="flex flex-col gap-5">
          {more.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      </aside>
    </div>
  );
}
