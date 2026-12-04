"use client";

import { useEffect } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Counts a real reader view from the browser. The article page itself is
// ISR-cached, so a server-side counter only ever saw revalidations — this
// is what makes "Zinazosomwa Zaidi" meaningful. Once per tab session.
export default function ViewTracker({ articleId }: { articleId: string }) {
  useEffect(() => {
    const key = `viewed:${articleId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* private mode — still count */
    }
    fetch(`${API}/articles/${articleId}/view`, { method: "POST", keepalive: true }).catch(() => {});
  }, [articleId]);
  return null;
}
