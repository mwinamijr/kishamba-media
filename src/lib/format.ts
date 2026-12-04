import type { Article, ArticleType, UserSummary } from "@/types/api";

// Swahili labels for article formats — shown as kickers on cards and
// article pages, the way BBC/Al Jazeera label "Analysis" or "Opinion".
export const TYPE_LABELS: Record<ArticleType, string> = {
  NEWS: "Habari",
  ANALYSIS: "Uchambuzi",
  OPINION: "Maoni",
  FEATURE: "Makala",
  INTERVIEW: "Mahojiano",
  EXPLAINER: "Ufafanuzi",
  LIVE: "Mubashara",
  VIDEO: "Video",
  GALLERY: "Picha",
};

const SW_MONTHS = [
  "Januari", "Februari", "Machi", "Aprili", "Mei", "Juni",
  "Julai", "Agosti", "Septemba", "Oktoba", "Novemba", "Desemba",
];

// Fixed to East Africa Time so server-rendered and client-rendered dates
// agree regardless of where the server runs.
const TZ = "Africa/Dar_es_Salaam";

function eatParts(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ, year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return { y: get("year"), m: get("month"), d: get("day"), hh: get("hour"), mm: get("minute") };
}

export function formatDate(iso?: string | null, withTime = false) {
  if (!iso) return "";
  const { y, m, d, hh, mm } = eatParts(new Date(iso));
  const date = `${d} ${SW_MONTHS[m - 1]} ${y}`;
  return withTime ? `${date}, ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")} EAT` : date;
}

export function formatTime(iso: string) {
  const { hh, mm } = eatParts(new Date(iso));
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

// "dakika 5 zilizopita" style — used on cards for fresh stories, falls
// back to a full date after a day.
export function timeAgo(iso?: string | null, now = Date.now()) {
  if (!iso) return "";
  const diff = Math.max(0, now - new Date(iso).getTime());
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "sasa hivi";
  if (mins < 60) return `dakika ${mins} zilizopita`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `saa ${hours} zilizopita`;
  return formatDate(iso);
}

export function authorName(u?: UserSummary | null) {
  if (!u) return "";
  const full = [u.firstName, u.lastName].filter(Boolean).join(" ");
  return full || u.username;
}

export function articleUrl(a: Pick<Article, "slug">) {
  return `/habari/${a.slug}`;
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Kishamba Media";

// Accepts the common YouTube/Vimeo URL shapes and returns an embeddable
// URL, or null for anything else (never embed arbitrary URLs).
export function toEmbedUrl(url?: string | null) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtube.com" && u.searchParams.get("v")) {
      return `https://www.youtube-nocookie.com/embed/${u.searchParams.get("v")}`;
    }
    if (host === "youtube.com" && u.pathname.startsWith("/embed/")) return `https://www.youtube-nocookie.com${u.pathname}`;
    if (host === "youtube.com" && u.pathname.startsWith("/shorts/")) {
      return `https://www.youtube-nocookie.com/embed/${u.pathname.split("/")[2]}`;
    }
    if (host === "youtu.be") return `https://www.youtube-nocookie.com/embed${u.pathname}`;
    if (host === "vimeo.com" && /^\/\d+/.test(u.pathname)) return `https://player.vimeo.com/video${u.pathname}`;
    if (host === "player.vimeo.com") return url;
  } catch {
    /* not a URL */
  }
  return null;
}

// YouTube titles on the channel are often ALL CAPS; show them in sentence
// case on the site so they sit comfortably next to normal headlines,
// keeping the names below capitalised.
const PROPER_NOUNS = [
  "Simba", "Yanga", "Azam", "Taifa Stars", "Tanzania", "Zanzibar", "Dar es Salaam", "Dodoma", "Arusha", "Mwanza",
  "Kishamba", "Ligi Kuu", "CAF", "TFF", "NBC", "CRDB", "NMB", "Mo Dewji", "Manara",
];
const PROPER_RE = new RegExp(String.raw`\b(${PROPER_NOUNS.map((n) => n.toLowerCase()).join("|")})\b`, "g");
const PROPER_MAP = new Map(PROPER_NOUNS.map((n) => [n.toLowerCase(), n]));

export function displayTitle(title: string) {
  const letters = title.replace(/[^A-Za-z]/g, "");
  if (letters.length > 6 && letters === letters.toUpperCase()) {
    const lower = title.toLowerCase().replace(PROPER_RE, (m) => PROPER_MAP.get(m) ?? m);
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }
  return title;
}
