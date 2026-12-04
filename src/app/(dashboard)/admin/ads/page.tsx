"use client";

import { useState } from "react";
import { useDeleteAdMutation, useGetAdsQuery, useSaveAdMutation } from "@/lib/api";
import type { Ad, AdPlacement } from "@/types/api";
import { formatDate } from "@/lib/format";
import Button from "@/components/Button";
import ImageUploader from "@/components/ImageUploader";

const PLACEMENTS: { id: AdPlacement; label: string }[] = [
  { id: "LEADERBOARD", label: "Leaderboard 728×90 (ukurasa wa mbele)" },
  { id: "RECTANGLE", label: "Rectangle 300×250 (pembeni)" },
  { id: "IN_ARTICLE", label: "Ndani ya habari" },
];
const FIELD = "mt-1 w-full rounded border border-secondary-50 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none";
const toInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : "");
const fromInput = (d: string) => (d ? new Date(`${d}T00:00:00+03:00`).toISOString() : null);

function AdForm({ ad, onDone }: { ad?: Ad; onDone: () => void }) {
  const [save, { isLoading }] = useSaveAdMutation();
  const [f, setF] = useState({
    name: ad?.name ?? "",
    advertiser: ad?.advertiser ?? "",
    placement: ad?.placement ?? ("RECTANGLE" as AdPlacement),
    imageUrl: ad?.imageUrl ?? "",
    linkUrl: ad?.linkUrl ?? "https://",
    altText: ad?.altText ?? "",
    startsAt: toInput(ad?.startsAt) || new Date().toISOString().slice(0, 10),
    endsAt: toInput(ad?.endsAt),
    isActive: ad?.isActive ?? true,
  });
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!f.imageUrl) return setError("Pakia picha ya tangazo.");
    try {
      await save({
        id: ad?.id,
        ...f,
        altText: f.altText || null,
        startsAt: fromInput(f.startsAt) ?? undefined,
        endsAt: fromInput(f.endsAt),
      }).unwrap();
      onDone();
    } catch (err) {
      const d = (err as { data?: { message?: string; errors?: Record<string, string[]> } }).data;
      setError((d?.errors && Object.entries(d.errors).map(([k, v]) => `${k}: ${v[0]}`).join(", ")) || d?.message || "Imeshindikana.");
    }
  };

  return (
    <form onSubmit={submit} className="grid gap-3 rounded border border-secondary-50 bg-white p-4 sm:grid-cols-2">
      <label className="text-sm">Jina la kampeni<input required className={FIELD} value={f.name} onChange={set("name")} /></label>
      <label className="text-sm">Mtangazaji<input required className={FIELD} value={f.advertiser} onChange={set("advertiser")} /></label>
      <label className="text-sm">Nafasi
        <select className={FIELD} value={f.placement} onChange={set("placement")}>
          {PLACEMENTS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
      </label>
      <label className="text-sm">Kiungo (link)<input required type="url" className={FIELD} value={f.linkUrl} onChange={set("linkUrl")} /></label>
      <label className="text-sm">Inaanza<input type="date" className={FIELD} value={f.startsAt} onChange={set("startsAt")} /></label>
      <label className="text-sm">Inaisha (hiari)<input type="date" className={FIELD} value={f.endsAt} onChange={set("endsAt")} /></label>
      <label className="text-sm sm:col-span-2">Maelezo ya picha (alt)<input className={FIELD} value={f.altText} onChange={set("altText")} /></label>
      <div className="sm:col-span-2">
        <p className="mb-1 text-sm">Picha ya tangazo</p>
        <ImageUploader value={f.imageUrl} onChange={(url) => setF({ ...f, imageUrl: url })} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={f.isActive} onChange={set("isActive")} /> Hai
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" loading={isLoading}>Hifadhi</Button>
        <Button type="button" variant="ghost" onClick={onDone}>Ghairi</Button>
      </div>
      {error && <p className="text-sm text-red-600 sm:col-span-2">{error}</p>}
    </form>
  );
}

export default function AdsAdminPage() {
  const { data: ads, isLoading } = useGetAdsQuery();
  const [remove] = useDeleteAdMutation();
  const [editing, setEditing] = useState<Ad | "new" | null>(null);

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">Matangazo</h1>
          <p className="mt-1 text-sm text-secondary-500">
            Kampeni za moja kwa moja. Kila nafasi huzungusha matangazo yaliyo hai; isipokuwa na tangazo, tovuti huonyesha &quot;Tangaza nasi&quot;.
          </p>
        </div>
        {!editing && <Button onClick={() => setEditing("new")}>Tangazo jipya</Button>}
      </div>

      {editing && (
        <div className="mt-6">
          <AdForm ad={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />
        </div>
      )}

      {isLoading ? (
        <p className="mt-6 text-sm text-secondary-500">Inapakia…</p>
      ) : !ads?.length ? (
        <p className="mt-6 text-sm text-secondary-500">Hakuna matangazo bado.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-secondary-500">
              <tr><th className="py-2 pr-3"></th><th className="pr-3">Kampeni</th><th className="pr-3">Nafasi</th><th className="pr-3">Muda</th><th className="pr-3">Impressions</th><th className="pr-3">Clicks (CTR)</th><th></th></tr>
            </thead>
            <tbody>
              {ads.map((a) => (
                <tr key={a.id} className="border-t border-secondary-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <td className="py-2 pr-3"><img src={a.imageUrl} alt="" className="h-10 w-16 rounded object-cover" /></td>
                  <td className="pr-3"><p className="font-semibold text-ink">{a.name}</p><p className="text-xs text-secondary-500">{a.advertiser}{!a.isActive && " · Imesimamishwa"}</p></td>
                  <td className="pr-3 text-secondary-500">{a.placement}</td>
                  <td className="pr-3 text-xs text-secondary-500">{formatDate(a.startsAt)} – {a.endsAt ? formatDate(a.endsAt) : "bila mwisho"}</td>
                  <td className="pr-3">{a.impressions.toLocaleString("en-US")}</td>
                  <td className="pr-3">{a.clicks.toLocaleString("en-US")} ({a.impressions ? ((a.clicks / a.impressions) * 100).toFixed(1) : "0.0"}%)</td>
                  <td className="whitespace-nowrap">
                    <Button size="sm" variant="ghost" onClick={() => setEditing(a)}>Hariri</Button>{" "}
                    <Button size="sm" variant="danger" onClick={() => confirm(`Futa "${a.name}"?`) && remove(a.id)}>Futa</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
