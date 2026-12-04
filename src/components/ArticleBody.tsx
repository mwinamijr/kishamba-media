import type { ContentBlock } from "@/types/api";
import { toEmbedUrl } from "@/lib/format";
import CoverImage from "./CoverImage";

// Renders the typed content blocks from the authoring UI.
export default function ArticleBody({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="article-body">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "paragraph":
            return <p key={i}>{block.text}</p>;
          case "subheading":
            return <h2 key={i}>{block.text}</h2>;
          case "quote":
            return <blockquote key={i}>{block.text}</blockquote>;
          case "image":
            if (!block.imageUrl) return null;
            return (
              <figure key={i}>
                <div className="relative aspect-video w-full overflow-hidden rounded">
                  <CoverImage src={block.imageUrl} alt={block.text || ""} sizes="(max-width: 768px) 100vw, 720px" />
                </div>
                {block.text && <figcaption className="mt-2 font-sans text-sm text-secondary-500">{block.text}</figcaption>}
              </figure>
            );
          case "embed": {
            // `embed` was accepted by the editor but never rendered. Only
            // whitelisted video hosts are embedded; anything else shows as
            // a plain link rather than an arbitrary iframe.
            const src = toEmbedUrl(block.imageUrl || block.text);
            if (src) return <VideoEmbed key={i} src={src} />;
            const href = block.imageUrl || block.text;
            return href ? (
              <p key={i}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {href}
                </a>
              </p>
            ) : null;
          }
          default:
            return null;
        }
      })}
    </div>
  );
}

export function VideoEmbed({ src, title = "Video" }: { src: string; title?: string }) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded bg-black">
      <iframe
        src={src}
        title={title}
        className="absolute inset-0 h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    </div>
  );
}
