import Link from "next/link";
import type { YoutubeVideo } from "@/types/api";
import { displayTitle, timeAgo } from "@/lib/format";

// A YouTube upload from the Kishamba Media channel. Thumbnails come from
// i.ytimg.com and are shown with a plain <img> (no next/image host config
// needed, and YouTube already serves sized JPEGs).
export default function VideoCard({ video, dark = false, large = false }: { video: YoutubeVideo; dark?: boolean; large?: boolean }) {
  const href = video.article ? `/habari/${video.article.slug}` : `/video/${video.id}`;
  return (
    <Link href={href} className="group flex flex-col gap-2">
      <div className="relative aspect-video w-full overflow-hidden rounded bg-secondary-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={video.thumbnailUrl || `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <span className={`flex items-center justify-center rounded-full bg-primary-500/90 text-white shadow-lg ${large ? "h-16 w-16" : "h-11 w-11"}`}>
            <svg viewBox="0 0 24 24" className={large ? "h-7 w-7" : "h-5 w-5"} fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          </span>
        </span>
      </div>
      <h3 className={`font-serif font-semibold leading-snug group-hover:text-primary-500 ${large ? "text-2xl" : "text-[15px]"} ${dark ? "text-white" : "text-ink"}`}>
        {displayTitle(video.title)}
      </h3>
      <p className={`text-xs ${dark ? "text-white/60" : "text-secondary-500"}`}>
        {timeAgo(video.publishedAt)}
        {video.views != null && ` · watazamaji ${video.views.toLocaleString("en-US")}`}
      </p>
    </Link>
  );
}
