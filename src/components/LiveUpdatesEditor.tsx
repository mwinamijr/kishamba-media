"use client";

import { useState } from "react";
import { useCreateLiveUpdateMutation, useDeleteLiveUpdateMutation, useGetLiveUpdatesQuery } from "@/lib/api";
import { authorName, formatTime } from "@/lib/format";
import Button from "./Button";

// Newsroom tool for posting entries to a LIVE article. Entries appear on
// the public page within ~30s (LiveBlog polls).
export default function LiveUpdatesEditor({ articleId }: { articleId: string }) {
  const { data: updates = [], isLoading } = useGetLiveUpdatesQuery(articleId);
  const [create, { isLoading: posting }] = useCreateLiveUpdateMutation();
  const [remove] = useDeleteLiveUpdateMutation();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await create({ articleId, title: title || undefined, body, isPinned }).unwrap();
      setTitle("");
      setBody("");
      setIsPinned(false);
    } catch {
      setError("Imeshindikana kutuma tukio. Hakikisha habari ni ya aina 'Mubashara' na umeihifadhi.");
    }
  };

  return (
    <section className="rounded border border-red-200 bg-red-50/40 p-4">
      <h2 className="flex items-center gap-2 font-sans text-lg font-bold text-ink">
        <span className="live-dot" aria-hidden="true" /> Matukio Mubashara
      </h2>
      <form onSubmit={submit} className="mt-3 flex flex-col gap-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Kichwa kifupi (hiari) — mf. 'BAO! Dakika 27'"
          className="rounded border border-secondary-50 p-2 text-sm"
        />
        <textarea
          required
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          placeholder="Nini kimetokea?"
          className="rounded border border-secondary-50 p-2 text-sm"
        />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-secondary-500">
            <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} /> Bandika juu
          </label>
          <Button type="submit" loading={posting}>
            Chapisha tukio
          </Button>
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
      </form>
      <ul className="mt-4 flex flex-col gap-2">
        {isLoading && <li className="text-sm text-secondary-500">Inapakia…</li>}
        {updates.map((u) => (
          <li key={u.id} className="flex items-start justify-between gap-3 rounded bg-white p-2 text-sm">
            <div>
              <p className="text-xs text-secondary-500">
                {u.isPinned && "📌 "}
                {formatTime(u.createdAt)} · {authorName(u.author)}
              </p>
              {u.title && <p className="font-semibold">{u.title}</p>}
              <p>{u.body}</p>
            </div>
            <button
              type="button"
              onClick={() => remove({ articleId, id: u.id })}
              className="text-xs text-red-600 hover:underline"
            >
              Futa
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
