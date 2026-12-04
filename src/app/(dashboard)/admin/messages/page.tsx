"use client";

import { useState } from "react";
import { useDeleteContactMessageMutation, useGetContactMessagesQuery, useMarkContactReadMutation } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import Button from "@/components/Button";

export default function MessagesAdminPage() {
  const { data: messages, isLoading } = useGetContactMessagesQuery();
  const [markRead] = useMarkContactReadMutation();
  const [remove] = useDeleteContactMessageMutation();
  const [open, setOpen] = useState<string | null>(null);
  const unread = messages?.filter((m) => !m.isRead).length ?? 0;

  return (
    <div>
      <h1 className="font-serif text-2xl font-bold text-ink">Ujumbe wa wasomaji</h1>
      <p className="mt-1 text-sm text-secondary-500">Kutoka fomu ya Wasiliana Nasi — {unread} haujasomwa.</p>
      {isLoading ? (
        <p className="mt-6 text-sm text-secondary-500">Inapakia…</p>
      ) : !messages?.length ? (
        <p className="mt-6 text-sm text-secondary-500">Hakuna ujumbe.</p>
      ) : (
        <ul className="mt-6 flex flex-col divide-y divide-secondary-50 rounded border border-secondary-50 bg-white">
          {messages.map((m) => (
            <li key={m.id} className={m.isRead ? "" : "bg-primary-50/40"}>
              <button
                type="button"
                className="flex w-full items-start justify-between gap-4 p-4 text-left"
                aria-expanded={open === m.id}
                onClick={() => {
                  setOpen(open === m.id ? null : m.id);
                  if (!m.isRead) markRead(m.id);
                }}
              >
                <span className="min-w-0">
                  <span className={`block ${m.isRead ? "text-ink" : "font-bold text-ink"}`}>{m.subject}</span>
                  <span className="block truncate text-xs text-secondary-500">{m.name} · {m.email}</span>
                </span>
                <span className="shrink-0 text-xs text-secondary-500">{formatDate(m.createdAt)} {formatTime(m.createdAt)}</span>
              </button>
              {open === m.id && (
                <div className="px-4 pb-4">
                  <p className="whitespace-pre-line text-sm text-ink">{m.message}</p>
                  <div className="mt-3 flex gap-2">
                    <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`} className="rounded bg-primary-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-primary-600">Jibu kwa barua pepe</a>
                    <Button size="sm" variant="danger" onClick={() => confirm("Futa ujumbe huu?") && remove(m.id)}>Futa</Button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
