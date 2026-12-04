"use client";

import { useEffect, useState } from "react";
import type { LiveUpdate } from "@/types/api";
import { authorName, formatTime } from "@/lib/format";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const POLL_MS = 30_000;

// Live blog timeline. Server-rendered with the first batch, then polls for
// new entries every 30s while the tab is visible.
export default function LiveBlog({ articleId, initial }: { articleId: string; initial: LiveUpdate[] }) {
  const [updates, setUpdates] = useState(initial);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await fetch(`${API}/articles/${articleId}/live-updates`, { cache: "no-store" });
        if (res.ok && !cancelled) {
          setUpdates(await res.json());
          setLastChecked(new Date());
        }
      } catch {
        /* keep showing what we have */
      }
    };
    const timer = setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [articleId]);

  return (
    <section aria-labelledby="live-heading" className="mt-8">
      <div className="mb-4 flex items-center justify-between border-t-4 border-red-600 pt-2">
        <h2 id="live-heading" className="flex items-center gap-2 font-sans text-lg font-bold text-ink">
          <span className="live-dot" aria-hidden="true" /> Matukio Mubashara
        </h2>
        <span className="text-xs text-secondary-500" aria-live="polite">
          {lastChecked ? `Imesasishwa ${formatTime(lastChecked.toISOString())}` : "Inajisasisha kila sekunde 30"}
        </span>
      </div>
      {updates.length === 0 && <p className="text-sm text-secondary-500">Matukio yataanza kuonekana hapa hivi punde.</p>}
      <ol className="flex flex-col">
        {updates.map((u) => (
          <li
            key={u.id}
            className={`relative border-l-2 pb-6 pl-5 ${u.isPinned ? "border-primary-500" : "border-secondary-50"}`}
          >
            <span
              className={`absolute -left-[5px] top-1 h-2 w-2 rounded-full ${u.isPinned ? "bg-primary-500" : "bg-red-600"}`}
              aria-hidden="true"
            />
            <p className="text-xs font-semibold text-secondary-500">
              {u.isPinned ? "📌 Imebandikwa · " : ""}
              <time dateTime={u.createdAt}>{formatTime(u.createdAt)}</time> · {authorName(u.author)}
            </p>
            {u.title && <h3 className="mt-1 font-sans text-base font-bold text-ink">{u.title}</h3>}
            <p className="mt-1 whitespace-pre-line font-serif text-[1.05rem] leading-7 text-ink">{u.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
