import "server-only";
import { cookies } from "next/headers";
import type {
  Article,
  ArticleType,
  AuthorProfile,
  Category,
  LiveUpdate,
  Paginated,
  PublicCorrection,
  Tag,
  YoutubeVideo,
} from "@/types/api";

const API_URL = process.env.API_URL || "http://localhost:5000/api";

export class ApiError extends Error {
  constructor(public status: number, path: string) {
    super(`API error ${status} fetching ${path}`);
  }
}

async function apiFetch<T>(path: string, revalidate = 60, forwardSession = false): Promise<T> {
  const headers: HeadersInit = {};
  if (forwardSession) {
    // Server Components can't rely on the browser's cookie jar — fetch()
    // here is a plain server-to-server request, so the session cookie has
    // to be read off the incoming request and attached explicitly, or the
    // backend sees an anonymous request no matter who's actually signed
    // in. Only needed for requests that might return non-public content;
    // ISR-cached public reads (revalidate > 0, below) skip this since
    // attaching a per-visitor cookie to a shared cache entry would leak
    // one person's session data into another visitor's cached response.
    const sessionCookie = (await cookies()).get("session");
    if (sessionCookie) headers.Cookie = `session=${sessionCookie.value}`;
  }
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate }, headers });
  if (!res.ok) {
    throw new ApiError(res.status, path);
  }
  return res.json();
}

const EMPTY_PAGE: Paginated<Article> = { data: [], page: 1, pageSize: 0, total: 0, totalPages: 0 };

// Used by Server Components for the first server-rendered paint of public
// pages (ISR-cached). Client-side interactivity (dashboards, mutations,
// comments) goes through the RTK Query api slice in lib/api.ts instead —
// both hit the same REST endpoints.

export interface ArticleQuery {
  category?: string;
  q?: string;
  tag?: string;
  page?: number;
  pageSize?: number;
  type?: ArticleType | ArticleType[];
  featured?: boolean;
  breaking?: boolean;
  author?: string;
  exclude?: string;
  sort?: "latest" | "popular";
  days?: number;
}

export function getPublishedArticles(params: ArticleQuery = {}, revalidate = 60) {
  const qs = new URLSearchParams({ status: "PUBLISHED" });
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "" || value === false) continue;
    qs.set(key, Array.isArray(value) ? value.join(",") : String(value));
  }
  return apiFetch<Paginated<Article>>(`/articles?${qs.toString()}`, revalidate);
}

// Homepage/sidebars render many independent blocks — one failing (or the
// API being briefly down during a rebuild) should leave that block empty,
// not take the whole page down with a 500.
export async function getPublishedArticlesSafe(params: ArticleQuery = {}, revalidate = 60) {
  try {
    return await getPublishedArticles(params, revalidate);
  } catch {
    return EMPTY_PAGE;
  }
}

// `forwardSession` must stay opt-in (default false), never inferred from
// `revalidate` — attaching one visitor's session cookie to a *cacheable*
// (`revalidate > 0`) fetch would leak that cookie into a cache entry
// Next.js can serve to other visitors. The public article page (revalidate
// defaults to 30s, no cookie) and the newsroom edit-page preview
// (revalidate: 0, cookie forwarded explicitly below) are different enough
// call sites that this has to be a real parameter, not a derived default.
export function getArticleBySlug(slug: string, revalidate = 30, forwardSession = false) {
  return apiFetch<Article>(`/articles/${encodeURIComponent(slug)}`, revalidate, forwardSession);
}

export async function getCategories() {
  try {
    return await apiFetch<Category[]>(`/categories`, 300);
  } catch {
    return [] as Category[];
  }
}

export async function getTags() {
  try {
    return await apiFetch<Tag[]>(`/tags`, 300);
  } catch {
    return [] as Tag[];
  }
}

export function getAuthor(username: string) {
  return apiFetch<AuthorProfile>(`/authors/${encodeURIComponent(username)}`, 300);
}

export async function getCorrections(articleId: string) {
  try {
    return await apiFetch<PublicCorrection[]>(`/articles/${articleId}/corrections`, 60);
  } catch {
    return [] as PublicCorrection[];
  }
}

export async function getLiveUpdates(articleId: string) {
  try {
    return await apiFetch<LiveUpdate[]>(`/articles/${articleId}/live-updates`, 15);
  } catch {
    return [] as LiveUpdate[];
  }
}

// --- YouTube channel videos (synced by the API from the channel feed) ---
export async function getVideos(page = 1, pageSize = 12) {
  try {
    return await apiFetch<Paginated<YoutubeVideo>>(`/videos?page=${page}&pageSize=${pageSize}`, 300);
  } catch {
    return { data: [], page: 1, pageSize, total: 0, totalPages: 0 } as Paginated<YoutubeVideo>;
  }
}

export function getVideo(id: string) {
  return apiFetch<YoutubeVideo>(`/videos/${encodeURIComponent(id)}`, 300);
}
