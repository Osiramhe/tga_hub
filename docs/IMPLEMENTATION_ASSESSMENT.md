# General Assembly Hub — Implementation Assessment

Assessment date: October 2026. Visual references: in-repo Stitch (dark editorial, `apps/web` + `.design-sketch/`) and downloaded `stitch_koinonia_general_assembly_hub` (light ivory/gold hero — **palette differs**; treat product choice before replacing current public UI).

## 1. Existing stack

| Layer    | Status                                                                |
| -------- | --------------------------------------------------------------------- |
| Monorepo | pnpm workspaces + Turborepo                                           |
| Web      | Next.js 15 App Router, React 19, Tailwind v4, `@gah/ui`, Stitch shell |
| API      | NestJS 11, Prisma, MySQL, Redis module present                        |
| Types    | `@gah/types` shared contracts                                         |
| Infra    | Docker Compose for MySQL/Redis; env via `@gah/config` Zod schemas     |

## 2. Existing frontend routes (public)

| Route                                                                         | Notes                                                                                                                     |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                                           | Campaign hub (Stitch dark theme); **`getCampaignConfig()` → `GET /public/campaign/:slug`** (fallback: `campaign-2026.ts`) |
| `/event`, `/programme`, `/watch`, `/logistics`, `/faq`, `/updates`, `/invite` | Same API-backed config                                                                                                    |
| `/api/*`                                                                      | BFF: attribution, invites                                                                                                 |

**Missing:** `/admin/*`, PWA manifest/service worker, SSE client, registration success route.

## 3. Existing components

- **Design system:** `@gah/ui` (tokens, buttons, cards, layout, campaign primitives).
- **Campaign:** hero, sections, viral invite module (confetti, personal URLs).
- **Stitch:** shell, countdown, Material icons.
- **Attribution:** capture, CTA links, share, notification subscribe stub.

## 4. Existing backend

- `PublicModule`: `GET /public/homepage/:slug`, `GET /public/campaign/:slug` (published filters + `mapEventToCampaignConfig`).
- `AttributionModule`: sessions + events.
- `InvitesModule`: create/open/convert viral invites.
- `AuthModule`: `POST /auth/login`, `GET /auth/me` (JWT + bcrypt).
- `AdminModule`: `GET/PUT /admin/event/:slug` (RBAC + audit log on update).
- **Still missing:** admin UI, SSE, push, campaign links/QR, analytics warehouse, workers, most admin CRUD.

## 5. Database (MySQL / Prisma)

**Present:** `events`, `programme_items`, `guests`, `faqs`, `attribution_*`, `invites`, `invite_events`, `seed_status`.

**Missing (spec):** users/roles/RBAC, live_updates, push_*, campaigns/campaign_links/qr_codes, visitors/sessions/analytics_events, audit_logs, aggregations, integrations.

**Data drift:** Seed still uses June 2026 / Lagos sample; frontend config uses 18–22 Nov 2026 / venue TBC.

## 6. Authentication

- `JWT_SECRET` in env examples only — **no login, sessions, or RBAC implemented**.

## 7. UI pages vs spec layers

| Layer                           | Status                            |
| ------------------------------- | --------------------------------- |
| Public Hub                      | ~60% UI; ~30% real backend wiring |
| Campaign Intelligence Dashboard | Not started                       |
| Technical Operations Console    | Not started                       |

## 8. Missing functionality (priority)

1. DB-backed **event state engine** (operator-controlled, no deploy to change state).
2. **Auth + RBAC** (DASHBOARD_VIEWER, TECHNICAL_OPERATOR, TECHNICAL_SUPER_ADMIN).
3. Admin routes + APIs for event, programme, guests, logistics, watch, live updates, campaigns, QR, notifications, users.
4. **Analytics event engine** + dashboard aggregations (beyond attribution + invites).
5. **SSE** live updates + polling fallback.
6. **PWA** + Web Push + subscription storage + scheduled notification worker.
7. **Campaign link / QR** generation and first-touch attribution expansion.
8. Registration journey + attribution passthrough to external URL.
9. Align seed + public API with official GA 2026 content rules.
10. Optional: port new Stitch light hero **after** design sign-off (dates in sketch ≠ confirmed config).

## 9. Recommended implementation order

Follow spec Phases 1–8. Immediate next slices on `main`:

- **Phase 1 (in progress):** Extend Prisma (event state, guest/programme status, live_updates, logistics, user/role skeleton); public `GET /public/campaign/:slug`; wire hub to API with static fallback.
- **Phase 2:** Admin auth module; operator event state API; guest/programme CRUD with publish states; seed aligned to GA 2026.
- **Phase 3–4:** Analytics tables + campaign entities; dashboard read APIs.
- **Phase 5–6:** SSE + push + PWA.
- **Phase 7–8:** Full admin UI from existing/sketch patterns; hardening + tests + docs.

## 10. Architectural conflicts

| Issue                                           | Resolution                                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Two Stitch themes (dark vs light)               | Keep current dark hub until stakeholders pick; store new sketch under `.design-sketch/`   |
| Dual config (`campaign-2026.ts` vs DB seed)     | Single source: DB → API → web; file fallback for offline/dev only                         |
| Homepage API exists but home uses static config | Wire `getCampaignConfig()` on server components                                           |
| Invite module vs spec analytics                 | Extend into unified `analytics_events` in Phase 4; keep invites table for viral lifecycle |
| No queue worker yet                             | Add Redis-backed job runner before production push/scheduling                             |

---

Implementation proceeds phase-by-phase without replacing the stack or introducing non-MySQL primary databases.
