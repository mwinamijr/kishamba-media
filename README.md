# Kishamba Media — Frontend

The Next.js (App Router) frontend for the Kishamba Media news site, built
by **Techdometz Media** for Kishamba Media (a Tanzanian sports, news and
entertainment outlet) and for resale to similar media startups. A
BBC/Al Jazeera-style Swahili news site: server-rendered public pages for
speed and SEO, Kishamba TV video pages fed from YouTube, live blogs, ads,
mobile-money memberships, and a full newsroom and admin dashboard.

See [`../kishamba-nodejs/README.md`](../kishamba-nodejs/README.md) for the
API this app talks to (including the full RBAC role/permission system that
drives what the newsroom dashboard can show and do), and `../docs/` for the
sales proposal and business plan (PDF).

**Status (December 2026):** feature-complete for launch and tested
locally; not yet deployed.

---

## 1. Architecture

```
kishamba-media/src/
  app/
    layout.tsx                    # root layout: fonts, Redux provider, header/footer, site-wide SEO + JSON-LD
    page.tsx                      # home (ISR): lead story, section rails, Kishamba TV, most read
    kuhusu/page.tsx                # About
    wasiliana-nasi/page.tsx        # Contact (form → admin inbox)
    [category]/page.tsx            # data-driven category pages, paginated
    habari/[slug]/page.tsx          # story page: all article types, live blogs, video, paywall, JSON-LD
    mada/[slug]/page.tsx            # topic (tag) pages
    mwandishi/[username]/page.tsx   # author pages
    video/page.tsx, video/[id]/     # Kishamba TV — videos synced from YouTube
    matangazo/page.tsx              # Advertise with us
    uanachama/page.tsx              # Membership checkout (mobile money)
    sitemap.ts, robots.ts           # sitemap.xml (+ images, videos), robots.txt
    news-sitemap.xml/route.ts       # Google News sitemap (last 48 hours)
    rss.xml/route.ts                # RSS feed, optionally per section (?category=)
    tafuta/page.tsx                 # search
    ingia/page.tsx, jiunge/page.tsx  # Login/Register — role-aware post-auth redirect (§4)
    (dashboard)/
      layout.tsx                     # per-role-filtered nav tabs (Newsroom / Admin / Wasifu)
      newsroom/page.tsx              # unified editorial workflow board, permission+scope-filtered actions
      admin/                          # users, categories, tags, media, YouTube, ads, newsletter, messages, payments
      profile/page.tsx                # self-service profile + password change — every role's dashboard
    not-found.tsx
  components/                        # ArticleCard (+ Kicker), ArticleBody, CoverImage, LiveBlog, VideoCard, AdSlot,
                                     # PremiumGate, MembershipCheckout, NewsletterSignup, BrandLogo, Header, Footer, …
  lib/
    api.ts                            # RTK Query API slice — the client-side data layer (§3)
    server-api.ts                      # server-side fetch helpers for Server Components (§3)
    permissions.ts                     # client-side RBAC mirror: hasPermission/hasAnyPermission/isScopedToArticle
    route-access.ts                     # which permissions each protected route section requires — used by both middleware.ts and (dashboard)/layout.tsx
    dashboard.ts                        # getDashboardPathForRole, safeNextPath (open-redirect guard)
    scheduling.ts                        # isEmbargoed() — mirrors the backend's utils/scheduling.js, used by the newsroom board's UI-only embargo badge
    site.ts                               # outlet config: name, tagline, contacts, YouTube channel, socials, "built by"
    format.ts                             # dates/times in EAT, article URLs, type labels, YouTube embed URLs, title casing
    seo.tsx                               # JSON-LD helpers: organization, website search box, breadcrumbs
    store.ts, StoreProvider.tsx         # Redux store setup (RTK Query needs this even in the App Router)
  types/api.ts                          # shared TypeScript types matching the backend's Prisma schema
  middleware.ts                          # edge route protection for /admin, /newsroom, /profile — verifies the JWT's role claim (§4)
e2e/                                       # Playwright specs — see TESTING.md
vitest.config.ts, vitest.setup.ts           # unit/component test config — see TESTING.md
playwright.config.ts                         # e2e test config — see TESTING.md
```

**Stack:** Next.js 15 (App Router), React 19, TypeScript throughout,
Tailwind (only styling system — no competing CSS framework), Redux
Toolkit + RTK Query, `next/font/google` for typography.

## 2. Design system

The palette comes from the Kishamba Media logo and is defined in
`tailwind.config.ts`:
- **Red `#E1202B`** (`primary-500`) — buttons, links, active states,
  section rules, and the Breaking News ticker/badge (`breaking`).
- **Navy `#101342`** (`secondary-900`) — the header's section bar, the
  footer, the advertise and membership panels, and the theme colour.
- **White / `paper` `#FAFAFC`** backgrounds and **`ink` `#0E1030`** text.

The logo is in `public/brand/` (`mark.svg`, `logo.svg`, `logo-on-dark.svg`)
and rendered by `components/BrandLogo.tsx`; favicons, the touch icon and
the default social image (`og-default.png`) are generated from it.
- Typography: `Inter` (sans, UI chrome) + `Source Serif 4` (serif,
  headlines/body) — a standard editorial pairing: a humanist sans for
  navigation and metadata, a readable serif for the actual reading
  experience.

**Design principles this app follows** (worth keeping in mind for anything
new you build here):
- **One styling system.** Tailwind only. Don't add a second CSS framework
  "just for this one thing" — it's exactly how design consistency erodes.
- **Data-driven, not hardcoded.** Categories, tags, and site navigation come
  from the API (`getCategories`), not a hardcoded array in a component.
  Adding a category in the CMS should never require a code change.
- **Shared primitives over one-off markup.** `ArticleCard`, `Badge`,
  `SectionHeader` exist so every article listing/section heading looks and
  behaves the same everywhere, instead of each page reimplementing its own
  slightly-different card.
- **Server-rendered by default.** Public pages (home, category, article)
  are Server Components with ISR — fast first paint, real SEO, no
  content flash. Client components (`"use client"`) are reserved for
  things that genuinely need interactivity: forms, the comments section,
  the newsroom dashboard's action buttons.
- **Auth lives in an httpOnly cookie**, never in `localStorage` or any
  client-readable storage. The backend sets it on login; `fetchBaseQuery`
  is configured with `credentials: "include"` so it flows automatically.

## 3. Data layer: RTK Query

`src/lib/api.ts` is the single API slice for the whole app:

- `createApi` + `fetchBaseQuery`, `baseUrl` from `NEXT_PUBLIC_API_URL`,
  `credentials: "include"`.
- Endpoints mirror the backend's REST contract 1:1 (see
  `../kishamba-nodejs/README.md` §4): auth and users, categories, tags,
  articles and their workflow, revisions, comments, live updates, uploads,
  and the business endpoints — videos, ads, contact messages, newsletter,
  membership plans and payments.
- **Tag-based cache invalidation** is the payoff: `transitionArticleStatus`
  invalidates both the specific article and the article list, so the
  newsroom board refetches automatically after every submit/approve/
  publish/correct/retract action. No manual refetch logic anywhere in the
  app.
- `src/lib/server-api.ts` is a separate, plain-`fetch` helper Server
  Components use for the first ISR-cached paint of public pages — Server
  Components can't use client-side hooks, so this hits the same REST
  endpoints a different way, with Next's `revalidate` for cache control.
  `getArticleBySlug` takes an explicit `forwardSession` param (default
  `false`) — the newsroom edit page (`(dashboard)/newsroom/[slug]/edit`)
  passes `true` to preview a draft/in-review article server-side, which
  only works if the session cookie actually reaches the backend (plain
  server-side `fetch` has no browser cookie jar). This is opt-in and
  never inferred from `revalidate`, specifically so a *cacheable*
  (`revalidate > 0`) public-page fetch can never accidentally attach one
  visitor's session cookie to a response Next.js might serve to a
  different visitor from cache.
- `src/lib/StoreProvider.tsx` wraps the app in a client-boundary `Provider`,
  which RTK Query's cache needs even though most of the app is otherwise
  server-rendered.

## 4. Build status

### ✅ Done
- App shell: layout, global styles, Tailwind config with the resolved design tokens
- Public pages: home, category (data-driven), article (full SEO metadata + `NewsArticle` JSON-LD), About, Contact, 404
- Auth pages: login, register — cookie session set by the backend
- **`middleware.ts`** — edge route protection for `/admin`, `/newsroom`, `/profile`. Verifies the session cookie's JWT signature itself (via `jose`, since the edge runtime can't use the Node `jsonwebtoken` package) and checks the `role` claim against `lib/route-access.ts`'s per-section permission map — a real role check, not just cookie presence. The backend's `protect` middleware still re-reads the user's *current* role from Postgres on every API request and remains the actual source of truth; this is a fast first line of defense that can lag the backend by up to the token's 1-day lifetime if a role is downgraded mid-session (see the comment at the top of `middleware.ts`)
- RTK Query API slice + server-side fetch helper — now covers auth (including self-service profile/password updates), user administration, categories, articles, and comments
- Shared TypeScript types matching the backend's Prisma schema exactly, including all 13 RBAC roles
- Client-side permission mirror (`lib/permissions.ts`, includes `hasAnyPermission` and an `isScopedToArticle` mirror of the backend's SECTION_EDITOR scoping) for UI gating — hides actions a role can't perform; the backend remains the real enforcement point
- Design system primitives: `ArticleCard`, `SectionHeader`, `Badge`, `Button`, `AdSlot`
- `Header` (data-driven nav, logo, mobile hamburger nav via `MobileNav.tsx`, auth-aware `UserMenu.tsx`), `Footer` (contact details, social links, quick links, ad slot)
- **`UserMenu.tsx`** — replaces the header's Ingia/Jiunge links with an avatar + name + dropdown (Dashibodi / Wasifu wangu / Toka) once a session exists, via `useGetMeQuery`. `MobileNav.tsx` mirrors the same auth-aware links for small screens. Deliberately a small client component rather than reading the session in `Header.tsx` itself (a Server Component) — `Header` fetches categories with `revalidate: 3600` as an ISR-cached fragment shared across every visitor, and reading cookies there would force the whole layout (and every page under it) into per-request dynamic rendering, breaking ISR on the home/category/article pages
- **Login/register → role-aware landing** (`lib/dashboard.ts`'s `getDashboardPathForRole`) — after signing in, admin-tier roles land on `/admin`, working newsroom roles land on `/newsroom`, and plain readers land on `/profile`, instead of always bouncing to the homepage. If `middleware.ts` bounced someone off a protected route first, `?next=` (validated by `safeNextPath` against open-redirect) takes priority and sends them back where they were headed
- **`/profile` page** (`app/(dashboard)/profile/page.tsx`) — the "dashboard" every role has, including plain `USER`/`SUBSCRIBER` readers who have nothing else under `(dashboard)`. Self-service profile edit and password change, both server-enforced as self-only (or `user:manage` for the profile edit) — see `../kishamba-nodejs/README.md` §4 for a bugfix note on this
- `(dashboard)/layout.tsx` — nav tabs (Newsroom / Admin / Wasifu) filtered per-role via the same `lib/route-access.ts` map the middleware uses, so a reader on `/profile` doesn't see dead links that just bounce them back
- `CommentsSection` — recursive comment tree, RTK Query mutation for posting
- Unified newsroom board — lists articles, shows status-appropriate workflow action buttons **filtered by the viewer's actual permission and, for `SECTION_EDITOR`, their assigned category scope** (mirrors `kishamba-nodejs/controllers/articleController.js`'s `TRANSITION_PERMISSION`/`isScopedToArticle` exactly — previously every signed-in newsroom user saw every action button regardless of role and just got a 403 on click). Published/corrected articles get a "Toa Marekebisho" action that routes to the edit form instead of a bare status button, since a correction is always a content edit with a mandatory note, never a status flip alone — see the backend README's note on the matching `TRANSITIONS` fix. An `APPROVED` article that's still embargoed (`lib/scheduling.ts`'s `isEmbargoed`, mirrors the backend's) shows an "Imepangwa: &lt;date&gt;" badge instead of a clickable Chapisha button that would just 400. Cache auto-invalidates on every transition
- `ArticleForm.tsx` has a "Ratiba ya kuchapisha (embargo)" `datetime-local` field for scheduling/embargoing a story — hidden once the article is already published, since the backend ignores it at that point. Fixed in passing while adding this: `dateline`/`isBreaking` were being silently dropped on article *creation* (never sent in the request body) — a pre-existing gap unrelated to scheduling, noticed and fixed alongside it
- **Article authoring form** (`components/ArticleForm.tsx`) — one form for both create and edit, with a block editor (add/remove/reorder paragraph/subheading/quote/image/embed blocks), category/tag/dateline/breaking-news fields, and a required correction note when editing an already-published article
- **Admin dashboard**: user list with pagination, inline role assignment (gated by `user:assign_role`, admin-level roles further gated to admin-level grantors — mirrors the backend's self-escalation guard), account creation with one-time password display, account deletion; category management (create/edit/delete, inline editing); **tag management** (create/rename/delete, shows per-tag article counts); media library (grid view of all uploaded images, delete gated by `media:manage`)
- Shared dashboard layout (`app/(dashboard)/layout.tsx`) — nav tabs between Newsroom and Admin
- **Image upload** (`components/ImageUploader.tsx`) — file picker with live preview, uploads immediately on selection, wired into the article authoring form's image blocks; falls back to a plain URL field for external images. Images are stored as bytes directly in Postgres by the backend, not S3 — see `../kishamba-nodejs/README.md` §2.1. No crop/resize step (the old app's `react-easy-crop` flow wasn't ported — noted as a gap, not silently dropped)
- **Search** (`app/tafuta/page.tsx` + `components/SearchBox.tsx`) — server-rendered results using the backend's `?q=` filter, paginated, linked from the header search icon. A basic substring match today, not a real search engine — worth upgrading to a real search engine (Postgres full-text, Meilisearch or Algolia) as traffic grows
- **Home page carousel** (`components/FeaturedCarousel.tsx`) — auto-advancing (6s), pauses on hover, prev/next + dot navigation, breaking stories shown first. Receives pre-fetched articles as props from the home page's Server Component rather than fetching client-side, so there's no extra request or loading flash
- **`Button` primitive** (`components/Button.tsx`) — 5 variants (primary/secondary/outline/ghost/danger), 3 sizes, loading state, and an `href` mode that renders as a styled `next/link` for CTAs that navigate rather than mutate. Applied across every form, the newsroom board, all admin pages, and comments — no more ad-hoc per-screen button styling
- **`AdSlot`** (`components/AdSlot.tsx`) — serves live direct-sold campaigns from `GET /api/ads/serve` (fetched in the reader's browser, so each view is a real impression even on cached pages; clicks go through the API's counting redirect). With nothing booked it shows a "Tangaza na Kishamba Media" house ad linking to `/matangazo`
- **Accessibility**: global `focus-visible` ring on every interactive element (one CSS rule, not per-component styling), a skip-to-content link, every image audited for `alt` text, resting-state text contrast fixed (plain-text links on white backgrounds moved from `primary-500` to the darker `primary-600`). Also, this session: **semantic heading order audited and fixed** — `page.tsx` (home), `[category]/page.tsx`, and `tafuta/page.tsx` had no `<h1>` at all (the home page's DOM led with the carousel's `<h2>`); all three now have a real `<h1>` (`sr-only` where a visible duplicate of the existing `SectionHeader` text would look redundant). **Keyboard dismissal** added to `UserMenu.tsx`'s dropdown and `MobileNav.tsx`'s panel — both previously only closed on an outside click or by choosing a link, with no way for a keyboard-only user to back out; both now close on Escape and return focus to the trigger button. **Breaking News colour check** (white on red `#E1202B`): contrast ratio 4.7:1 (WCAG AA for normal text), and red is never the only signal — the ticker and badges always carry the words "Habari Mpya", so the status doesn't depend on distinguishing the color at all
- **Mobile navigation** (`components/MobileNav.tsx`) — hamburger menu for small screens; the header previously hid the entire category nav below the `md` breakpoint with no alternative at all
- **Logo/favicon** — redrawn from the Kishamba Media logo (§2) and wired into `Header`, `Footer`, and `layout.tsx` metadata icons
- **Testing**: 44/44 unit/component tests passing (`lib/permissions.ts`, `lib/dashboard.ts`, `lib/route-access.ts`, `lib/scheduling.ts`, `UserMenu.tsx`, `Button.tsx`); Playwright e2e specs written and structurally reviewed against the actual app but not executable in the sandbox that wrote them (browser binary download blocked there) — see `TESTING.md` for exactly what's verified vs. not
- **`SECTION_EDITOR` category scope** (`app/(dashboard)/admin/users/page.tsx`'s `CategoryScopeEditor`) — a per-row multi-select on the admin Users page, shown only for `SECTION_EDITOR` accounts, backed by the new `PUT /api/auth/users/:id/categories` endpoint (`user:assign_role`-gated, same as the role dropdown next to it). Full-replace on every checkbox toggle, matching the endpoint's semantics — what's checked is always exactly the server's current scope, never a client-side diff. Previously this required Prisma Studio (`../kishamba-nodejs/README.md` §3.5)

- **News experience** — home page with lead story, section rails and most-read; story pages for every article type (news, analysis, opinion, feature, interview, explainer, live, video, gallery) with featured images, video embeds, related stories, share buttons, reading time, and correction/retraction notices; topic and author pages; breaking-news ticker
- **Live blogs** — `LIVE` stories show a running feed of updates (pinned summary first); editors post updates from the newsroom edit page (`LiveUpdatesEditor`)
- **Kishamba TV** — `/video` and `/video/[id]`, fed automatically from the YouTube channel; a TV rail on the home page; subscribe buttons. ALL-CAPS YouTube titles are shown in sentence case with club and place names kept capitalised
- **Memberships & paywall** — `/uanachama` checkout (plans, Lipa Namba instructions, M-Pesa/Tigo Pesa/Airtel Money/HaloPesa transaction ID, payment history). Members-only stories show a preview plus an offer; for members and staff, `PremiumGate` fetches the full story with their session. Article cards mark members-only stories
- **Newsletter & contact** — signup in the footer and on the home page; contact form feeding the admin inbox
- **Advertise page** — `/matangazo` with audience figures and ad formats
- **New admin screens** — Kishamba TV (sync, hide, turn a video into a draft or published story), Ads (campaigns, schedule, impressions, clicks, CTR), Newsletter (subscribers, digest preview, send now, history), Messages (reader inbox), Payments (approve or reject membership payments). Access rules for each are in `lib/route-access.ts`
- **SEO** — Google News sitemap, sitemap with images/videos/authors/topics, RSS (all or per section), robots.txt; JSON-LD for the organization, website search box, breadcrumbs, `NewsArticle`/`OpinionNewsArticle`/`LiveBlogPosting`, `VideoObject`, and paywalled content (`isAccessibleForFree: false` + the `.paywall` element); large image previews; canonical URLs (each page of a section its own); search results kept out of the index; Search Console and Bing verification via env vars
- **Article form** — article type, editor's pick, members-only, featured image + caption, and video URL fields added

### 🔶 Half-done
- Registration POSTs directly instead of going through the RTK Query slice (intentional for now — it's a one-off action unlike login/logout, which are reused across auth-gated UI state)
- Accessibility pass covers contrast/focus/alt-text/skip-link, semantic heading order, keyboard dismissal on the two dropdown/panel widgets, and a contrast check on the red Breaking News colour — not done: a full screen-reader walkthrough (NVDA/VoiceOver) and a systematic keyboard-only tab-order pass across every page (only the two components with open/close state were reviewed for keyboard dismissal specifically)
- Responsive pass covers the header/nav and verifies no overflow on small screens, but hasn't had a deliberate tablet-breakpoint or touch-target-sizing review
- `/profile` covers name/username/email/phone/password; no profile picture upload UI yet (the backend field `profilePicUrl` already exists — `ImageUploader.tsx` isn't wired into this form)
- e2e coverage: written for auth/middleware and the core editorial workflow, but not yet run for real anywhere — see `TESTING.md`. Comments, image upload, and the admin CRUD screens have no e2e coverage at all yet

### ⬜ Not done
- Image crop/resize before upload
- Dark mode
- Revision history UI (corrections are shown on the story page, but there's no editor-facing page listing every revision of a story yet)
- Automated tests for the new pages (video, membership, ads, admin screens) — verified by hand in the browser only
- Deployment

## 5. Environment variables

```
# Server-side only (Server Components, route handlers)
API_URL=http://localhost:5000/api

# Client-side (RTK Query, browser fetches) — must be NEXT_PUBLIC_ to reach the browser bundle
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Public URL of the site — used for canonical URLs, sitemaps, RSS and
# social previews.
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional: Search Console / Bing ownership tokens (rendered as meta tags).
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=
NEXT_PUBLIC_BING_SITE_VERIFICATION=

# Must be the EXACT same value as JWT_SECRET in kishamba-nodejs/.env — the edge
# middleware verifies the session cookie's signature itself (see §4's note
# on middleware.ts). Server-side-only (no NEXT_PUBLIC_ prefix); read at the
# edge, never shipped to the browser bundle.
JWT_SECRET=
```

## 6. Getting started

```bash
cp .env.example .env.local   # point at your running backend, see ../kishamba-nodejs/README.md §5
pnpm install
pnpm run dev
```

**Note on `pnpm-workspace.yaml`:** this file exists solely to allowlist the
build scripts for `sharp` and `unrs-resolver` (native dependencies pulled
in by Next.js) via `onlyBuiltDependencies` — pnpm 10+ blocks build scripts
for unlisted dependencies by default as a supply-chain-security measure. It
does **not** make this a pnpm workspace/monorepo; the `packages: ["."]`
entry is required by pnpm's schema whenever the file exists at all, even
for a single package. If you see a `sharp`/`unrs-resolver` build-scripts
prompt anyway, run `pnpm approve-builds`.

Requires the backend running and seeded (`pnpm run prisma:seed` there) so
`/api/categories` returns data — the header nav and category pages depend
on it. For a full demo with stories, videos, ads and members, run
`pnpm seed:demo` in the backend instead.

## 7. Verifying a build

```bash
pnpm install
pnpm exec tsc --noEmit    # type-check
pnpm run build        # production build
```

If `next/font/google` fails to fetch in a network-restricted environment
(some CI/sandbox setups block `fonts.googleapis.com`), switch
`src/app/layout.tsx` to locally hosted font files instead of
`next/font/google` — this isn't a code issue, just an environment network
policy difference.
