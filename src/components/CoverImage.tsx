import Image from "next/image";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// next/image only optimizes hosts listed in next.config.js (our own API's
// /uploads). An editor can also paste any external image URL as a cover,
// which would make next/image throw at render time — so anything that
// isn't ours is rendered unoptimized instead of crashing the page.
function isOwnUpload(src: string) {
  return src.startsWith(`${API.replace(/\/$/, "")}/uploads/`);
}

export default function CoverImage({
  src,
  alt,
  priority,
  sizes = "(max-width: 768px) 100vw, 50vw",
  className = "",
}: {
  src?: string | null;
  alt: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  if (!src) {
    return (
      <div className={`flex h-full w-full items-center justify-center bg-secondary-50 ${className}`} aria-hidden="true">
        <span className="font-serif text-lg font-bold text-secondary-500/40">Kishamba</span>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      unoptimized={!isOwnUpload(src)}
      className={`object-cover ${className}`}
    />
  );
}
