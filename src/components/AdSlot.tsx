"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const SIZES = {
  leaderboard: "h-24 w-full max-w-[728px]", // 728x90-ish, header/between-sections
  rectangle: "aspect-[6/5] w-full max-w-[300px]", // 300x250, sidebar
  banner: "h-24 w-full", // full-width in-content banner
  square: "aspect-square w-full max-w-[250px]",
} as const;

type AdSize = keyof typeof SIZES;
const PLACEMENT: Record<AdSize, string> = {
  leaderboard: "LEADERBOARD",
  rectangle: "RECTANGLE",
  banner: "IN_ARTICLE",
  square: "RECTANGLE",
};

interface ServedAd {
  id: string;
  imageUrl: string;
  altText?: string | null;
  advertiser: string;
  clickUrl: string;
}

// Serves direct-sold campaigns managed in Admin → Matangazo. Fetched from
// the reader's browser so every load is a real, counted impression (the
// pages themselves are cached). With nothing booked for the slot it shows
// a "Tangaza nasi" house ad instead of an empty box.
export default function AdSlot({ size = "banner" }: { size?: AdSize; label?: string }) {
  const [ad, setAd] = useState<ServedAd | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API}/ads/serve?placement=${PLACEMENT[size]}`, { cache: "no-store" })
      .then((r) => (r.status === 200 ? r.json() : null))
      .then((a) => !cancelled && setAd(a))
      .catch(() => !cancelled && setAd(null));
    return () => {
      cancelled = true;
    };
  }, [size]);

  const box = `relative overflow-hidden rounded ${SIZES[size]}`;

  if (ad) {
    return (
      <aside aria-label="Tangazo" className={box}>
        <a href={`${API}${ad.clickUrl}`} target="_blank" rel="noopener sponsored" className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ad.imageUrl} alt={ad.altText || `Tangazo: ${ad.advertiser}`} className="h-full w-full object-cover" />
        </a>
        <span className="absolute right-1 top-1 rounded bg-black/50 px-1 text-[10px] text-white">Tangazo</span>
      </aside>
    );
  }

  return (
    <aside aria-label="Tangazo" className={`${box} border border-dashed border-secondary-100 bg-secondary-50/50`}>
      {ad === null && (
        <Link href="/matangazo" className="flex h-full w-full flex-col items-center justify-center gap-1 p-3 text-center">
          <span className="text-sm font-bold text-secondary-900">Tangaza na Kishamba Media</span>
          <span className="text-xs text-secondary-500">Fikia maelfu ya wasomaji na watazamaji kila siku ›</span>
        </Link>
      )}
    </aside>
  );
}
