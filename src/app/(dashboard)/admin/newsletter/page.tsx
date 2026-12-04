"use client";

import { useState } from "react";
import { useGetNewsletterIssuesQuery, useGetNewsletterPreviewQuery, useGetSubscribersQuery, useSendNewsletterMutation } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import Button from "@/components/Button";

export default function NewsletterAdminPage() {
  const { data: subs } = useGetSubscribersQuery();
  const { data: preview, refetch } = useGetNewsletterPreviewQuery();
  const { data: issues } = useGetNewsletterIssuesQuery();
  const [send, { isLoading }] = useSendNewsletterMutation();
  const [note, setNote] = useState<string | null>(null);
  const active = subs?.filter((s) => s.isActive) ?? [];

  const sendNow = async () => {
    if (!confirm(`Tuma jarida kwa wasajili ${active.length} sasa hivi?`)) return;
    try {
      const r = await send().unwrap();
      setNote(r.sent ? `Limetumwa kwa ${r.sent}.` : `Halikutumwa: ${r.reason ?? "hakuna habari mpya"}`);
    } catch {
      setNote("Imeshindikana kutuma.");
    }
  };

  return (
    <div>
      <h1 className="font-serif text-2xl font-bold text-ink">Jarida (Newsletter)</h1>
      <p className="mt-1 text-sm text-secondary-500">
        Muhtasari wa habari kuu za saa 24 zilizopita. Unaweza kuutuma hapa, au uwashe utumaji wa kila asubuhi kwa
        <code className="mx-1 rounded bg-secondary-50 px-1">NEWSLETTER_AUTO_SEND=true</code> kwenye API.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded bg-secondary-900 p-4 text-white"><p className="text-3xl font-black">{active.length}</p><p className="text-sm text-white/70">Wasajili hai</p></div>
        <div className="rounded bg-secondary-50 p-4"><p className="text-3xl font-black text-ink">{(subs?.length ?? 0) - active.length}</p><p className="text-sm text-secondary-500">Wamejiondoa</p></div>
        <div className="rounded bg-secondary-50 p-4"><p className="text-3xl font-black text-ink">{issues?.length ?? 0}</p><p className="text-sm text-secondary-500">Matoleo yaliyotumwa</p></div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold text-ink">Hakikisho: {preview?.subject ?? "…"}</h2>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => refetch()}>Onyesha upya</Button>
              <Button size="sm" onClick={sendNow} loading={isLoading} disabled={!preview?.storyCount || !active.length}>Tuma sasa</Button>
            </div>
          </div>
          {note && <p role="status" className="mt-2 text-sm text-ink">{note}</p>}
          {preview && (
            <iframe title="Hakikisho la jarida" srcDoc={preview.html} sandbox="allow-same-origin" className="mt-3 h-[600px] w-full rounded border border-secondary-50 bg-white" />
          )}
        </section>
        <section className="flex flex-col gap-6">
          <div>
            <h2 className="font-semibold text-ink">Matoleo ya karibuni</h2>
            <ul className="mt-2 flex flex-col gap-2 text-sm">
              {issues?.length ? issues.map((i) => (
                <li key={i.id} className="border-b border-secondary-50 pb-2"><p className="text-ink">{i.subject}</p><p className="text-xs text-secondary-500">{formatDate(i.sentAt)} {formatTime(i.sentAt)} · wapokeaji {i.recipientCount}</p></li>
              )) : <li className="text-secondary-500">Bado hakuna.</li>}
            </ul>
          </div>
          <div>
            <h2 className="font-semibold text-ink">Wasajili</h2>
            <ul className="mt-2 max-h-80 overflow-y-auto text-sm">
              {subs?.map((s) => (
                <li key={s.id} className="flex justify-between border-b border-secondary-50 py-1.5">
                  <span className={s.isActive ? "text-ink" : "text-secondary-500 line-through"}>{s.email}</span>
                  <span className="text-xs text-secondary-500">{formatDate(s.createdAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
