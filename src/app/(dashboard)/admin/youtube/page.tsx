"use client";

import { useState } from "react";
import Link from "next/link";
import {
  useCreateArticleFromVideoMutation,
  useGetMeQuery,
  useGetVideosAdminQuery,
  useSetVideoHiddenMutation,
  useSyncVideosMutation,
} from "@/lib/api";
import { hasPermission, PERMISSIONS } from "@/lib/permissions";
import { displayTitle, formatDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import Button from "@/components/Button";

export default function YoutubeAdminPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetVideosAdminQuery(page);
  const { data: me } = useGetMeQuery();
  const [sync, { isLoading: syncing }] = useSyncVideosMutation();
  const [setHidden] = useSetVideoHiddenMutation();
  const [toArticle] = useCreateArticleFromVideoMutation();
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const canPublish = me?.user ? hasPermission(me.user.role, PERMISSIONS.ARTICLE_PUBLISH) : false;

  const runSync = async () => {
    setNote(null);
    try {
      const r = await sync().unwrap();
      setNote(r.skipped ? `Imesimama: ${r.skipped}` : `Video ${r.synced} zimesasishwa kutoka YouTube.`);
    } catch {
      setNote("Imeshindikana kufikia YouTube. Jaribu tena baadaye.");
    }
  };

  const makeArticle = async (id: string, publish: boolean) => {
    setBusy(id);
    try {
      const r = await toArticle({ id, publish }).unwrap();
      setNote(r.status === "PUBLISHED" ? `Habari imechapishwa: /habari/${r.slug}` : `Rasimu imeundwa — ihariri kwenye Newsroom (${r.slug}).`);
    } catch (e) {
      setNote((e as { data?: { message?: string } }).data?.message || "Imeshindikana.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">Kishamba TV (YouTube)</h1>
          <p className="mt-1 text-sm text-secondary-500">
            Video mpya za{" "}
            <a href={SITE.youtube.url} target="_blank" rel="noopener noreferrer" className="text-primary-600">
              {SITE.youtube.handle}
            </a>{" "}
            huingia zenyewe kila dakika 15. Ficha video usiyotaka ionekane, au igeuze kuwa habari kamili.
          </p>
        </div>
        <Button onClick={runSync} loading={syncing}>
          Sasisha sasa
        </Button>
      </div>
      {note && <p role="status" className="mt-4 rounded bg-secondary-50 px-3 py-2 text-sm text-ink">{note}</p>}

      {isLoading ? (
        <p className="mt-6 text-sm text-secondary-500">Inapakia…</p>
      ) : !data?.data.length ? (
        <p className="mt-6 text-sm text-secondary-500">Hakuna video bado — bofya &quot;Sasisha sasa&quot;.</p>
      ) : (
        <ul className="mt-6 flex flex-col divide-y divide-secondary-50">
          {data.data.map((v) => (
            <li key={v.id} className={`flex flex-col gap-3 py-3 sm:flex-row sm:items-center ${v.isHidden ? "opacity-50" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v.thumbnailUrl || ""} alt="" className="aspect-video w-40 shrink-0 rounded object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{displayTitle(v.title)}</p>
                <p className="text-xs text-secondary-500">
                  {formatDate(v.publishedAt)}
                  {v.views != null && ` · ${v.views.toLocaleString("en-US")} views`}
                  {v.isHidden && " · Imefichwa"}
                </p>
                {v.article && (
                  <Link href={`/habari/${v.article.slug}`} className="text-xs font-semibold text-primary-600">
                    Ina habari yake ›
                  </Link>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="ghost" onClick={() => setHidden({ id: v.id, isHidden: !v.isHidden })}>
                  {v.isHidden ? "Onyesha" : "Ficha"}
                </Button>
                {!v.article && (
                  <>
                    <Button size="sm" variant="ghost" loading={busy === v.id} onClick={() => makeArticle(v.id, false)}>
                      Unda rasimu
                    </Button>
                    {canPublish && (
                      <Button size="sm" loading={busy === v.id} onClick={() => makeArticle(v.id, true)}>
                        Chapisha kama habari
                      </Button>
                    )}
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && data.totalPages > 1 && (
        <div className="mt-4 flex gap-2">
          <Button size="sm" variant="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>‹ Nyuma</Button>
          <span className="self-center text-sm text-secondary-500">{page} / {data.totalPages}</span>
          <Button size="sm" variant="ghost" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Mbele ›</Button>
        </div>
      )}
    </div>
  );
}
