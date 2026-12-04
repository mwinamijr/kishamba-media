"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const FIELD = "w-full rounded border border-secondary-50 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    try {
      const res = await fetch(`${API}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const firstFieldError = body.errors && Object.values(body.errors as Record<string, string[]>)[0]?.[0];
        throw new Error(firstFieldError || body.message || "Imeshindikana kutuma ujumbe.");
      }
      setState("done");
      setMessage(body.message);
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Imeshindikana kutuma ujumbe.");
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium text-ink">
          Jina
          <input required minLength={2} value={form.name} onChange={set("name")} className={`mt-1 ${FIELD}`} />
        </label>
        <label className="text-sm font-medium text-ink">
          Barua pepe
          <input required type="email" value={form.email} onChange={set("email")} className={`mt-1 ${FIELD}`} />
        </label>
      </div>
      <label className="text-sm font-medium text-ink">
        Mada
        <select required value={form.subject} onChange={set("subject")} className={`mt-1 ${FIELD}`}>
          <option value="">— Chagua —</option>
          <option>Taarifa ya tukio (tip)</option>
          <option>Marekebisho ya habari</option>
          <option>Matangazo na ushirikiano</option>
          <option>Maoni ya jumla</option>
        </select>
      </label>
      <label className="text-sm font-medium text-ink">
        Ujumbe
        <textarea required minLength={10} rows={6} value={form.message} onChange={set("message")} className={`mt-1 ${FIELD}`} />
      </label>
      <button
        type="submit"
        disabled={state === "loading"}
        className="self-start rounded bg-primary-500 px-5 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
      >
        {state === "loading" ? "Inatuma…" : "Tuma ujumbe"}
      </button>
      {message && (
        <p role="status" className={`text-sm ${state === "error" ? "text-red-600" : "text-green-700"}`}>
          {message}
        </p>
      )}
    </form>
  );
}
