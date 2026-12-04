"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ContentBlock } from "@/types/api";
import { useGetMeQuery } from "@/lib/api";
import ArticleBody from "./ArticleBody";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// The cached article page always renders the public preview of a premium
// story. For a signed-in reader, this asks the API again with their
// session: members (and staff) get the full body back and it replaces the
// offer; everyone else sees the membership call to action.
export default function PremiumGate({ slug }: { slug: string }) {
  const { data: me, isLoading } = useGetMeQuery();
  const [blocks, setBlocks] = useState<ContentBlock[] | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!me?.user) return;
    fetch(`${API}/articles/${encodeURIComponent(slug)}`, { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((a) => {
        if (a && !a.isLocked) setBlocks(a.contentBlocks.slice(2));
      })
      .finally(() => setChecked(true));
  }, [me?.user, slug]);

  if (blocks) return <div className="mt-5"><ArticleBody blocks={blocks} /></div>;
  if (isLoading || (me?.user && !checked)) return <p className="mt-6 text-sm text-secondary-500">Inakagua uanachama…</p>;

  return (
    <div className="relative mt-2">
      <div className="pointer-events-none absolute -top-24 left-0 right-0 h-24 bg-gradient-to-t from-paper to-transparent" aria-hidden="true" />
      <div className="rounded-lg border-t-4 border-primary-500 bg-secondary-900 p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-wide text-primary-400">Habari ya Wanachama</p>
        <h2 className="mt-1 font-serif text-2xl font-bold">Endelea kusoma kwa kuwa mwanachama</h2>
        <p className="mt-2 text-sm text-white/80">Kuanzia TSh 5,000 kwa mwezi — lipa kwa M-Pesa, Tigo Pesa au Airtel Money.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/uanachama" className="rounded bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600">
            Jiunge sasa
          </Link>
          {!me?.user && (
            <Link href="/ingia" className="rounded border border-white/40 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">
              Tayari ni mwanachama? Ingia
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
