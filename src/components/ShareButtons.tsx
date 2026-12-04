"use client";

import { useState } from "react";

// WhatsApp first — it is where most Tanzanian readers share news.
export default function ShareButtons({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, cls: "bg-[#25D366] text-white" },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, cls: "bg-[#1877F2] text-white" },
    { name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`, cls: "bg-ink text-white" },
    { name: "Telegram", href: `https://t.me/share/url?url=${u}&text=${t}`, cls: "bg-[#229ED9] text-white" },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — ignore */
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Shiriki habari hii">
      <span className="text-xs font-semibold uppercase tracking-wide text-secondary-500">Shiriki:</span>
      {links.map((l) => (
        <a
          key={l.name}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`rounded px-3 py-1 text-xs font-semibold hover:opacity-90 ${l.cls}`}
        >
          {l.name}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        className="rounded border border-secondary-50 px-3 py-1 text-xs font-semibold text-secondary-500 hover:border-primary-500 hover:text-primary-600"
      >
        {copied ? "Imenakiliwa ✓" : "Nakili kiungo"}
      </button>
    </div>
  );
}
