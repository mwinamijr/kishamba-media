"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function NewsletterSignup({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    try {
      const res = await fetch(`${API}/newsletter`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message || "Imeshindikana");
      setState("done");
      setMessage(body.message || "Asante!");
      setEmail("");
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error && err.message !== "Validation failed" ? err.message : "Weka barua pepe sahihi.");
    }
  };

  return (
    <div>
      <h3 className={`font-serif text-lg font-bold ${dark ? "text-white" : "text-ink"}`}>Jarida la Kila Siku</h3>
      <p className={`mt-1 text-sm ${dark ? "text-secondary-50/70" : "text-secondary-500"}`}>
        Pokea habari kuu za siku kwenye barua pepe yako kila asubuhi.
      </p>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <label htmlFor={`nl-${dark ? "d" : "l"}`} className="sr-only">
          Barua pepe
        </label>
        <input
          id={`nl-${dark ? "d" : "l"}`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="barua@pepe.co.tz"
          className="min-w-0 flex-1 rounded border border-secondary-50 bg-white px-3 py-2 text-sm text-ink focus:border-primary-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="rounded bg-primary-500 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
        >
          Jiunge
        </button>
      </form>
      {message && (
        <p role="status" className={`mt-2 text-sm ${state === "error" ? "text-red-500" : dark ? "text-green-300" : "text-green-700"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
