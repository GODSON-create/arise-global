# ARISE — Structured Build Plan

The database, server functions and most public pages already exist. This plan structures the remaining work into phases, each one shippable and testable, ending with a functional audit.

## What already works

- Content schema: articles, categories, founders, companies, rankings + entries, builder shoutouts, nominations, voting rounds/nominees/votes, contact messages, newsletter, profiles, roles.
- Server-side data layer for public reads, community actions (nominate, vote, account) and admin CRUD, with role checks enforced in the database.
- Public pages: home, news + article, founders, companies, rankings, categories, search, about, contact, nominate, people's choice.
- Admin: overview, articles, founders, companies, rankings, subscribers, behind an admin gate.

## Phase 1 — Navigation, auth surface and route completeness

- Rework the ARISE header for mobile first: logo, search, menu on small screens; full nav (Home, News, Founders, Companies, Rankings, People's Choice, Nominate) from `md` up, plus a link back to Aurion.
- Mobile drawer with every destination including Categories, About, Contact, Account, Aurion; closes on navigation.
- Session-aware account affordance: signed out shows Sign in, signed in shows account menu with sign out.
- Add `/arise/login` and `/arise/register` as dedicated pages (the current combined auth page becomes the shared form), plus `/arise/account` with profile editing, nomination history and voting record.
- Add `/arise/shoutouts` — the Builder Spotlight feed with pagination.

## Phase 2 — Editorial homepage and content depth

- Re-sequence the homepage to the editorial priority: lead story, latest news, builder shoutouts, founder spotlight, startup spotlight, AI, Technology, Economy, Campus, rankings, People's Choice, newsletter.
- Tone the visual language toward editorial restraint: ink/white base, emerald for structure, gold reserved for recognition and rankings. Reduce glass and glow effects.
- Category-driven section rails (no hardcoded category lists) so AI, Technology, Economy and Campus render from the database.
- Editorial vs People's Choice badges applied consistently on rankings and voting surfaces.

## Phase 3 — Directories, article page, search

- Founders and companies directories get search, filters (category/industry, location), featured block and pagination that stays fast at large row counts.
- Article page: readable mobile measure, related stories, share row (WhatsApp, X, Facebook, LinkedIn, copy link), lazy images.
- Search results grouped by type (articles, founders, companies) with type labels.

## Phase 4 — Admin CMS completion

- New/edit sub-routes for articles, founders and companies with full field sets (SEO title/description, social image, scheduling, breaking/featured flags) and a rich-text body editor.
- `/arise/admin/categories`, `/arise/admin/nominations`, `/arise/admin/votes`, `/arise/admin/users`, `/arise/admin/settings`.
- Nominations moderation: pending / approved / rejected / featured tabs with a detail view and status actions.
- Voting management: create round, add nominees, open/close, live results with counts and percentages, publish winners.
- Bulk builder shoutout entry: a fast multi-row form so dozens of builders can be published in one pass.
- Dashboard cards extended to nominations, active voting and total votes.

## Phase 5 — Media library

- Create a storage bucket for ARISE media with upload restricted to editors and admins.
- `/arise/admin/media`: upload, preview grid, delete, copy URL, and a picker used by the article/founder/company editors.

## Phase 6 — SEO, states, accessibility, QA

- Per-route metadata: title, description, canonical, Open Graph and Twitter cards; Article structured data on stories and profile structured data on founders/companies.
- Skeleton loaders, button/form submitting states, friendly error states, and a written empty state for every list.
- Accessibility pass: semantic landmarks, alt text, focus visibility, keyboard operability, touch target sizes.
- Responsive sweep at 320 / 375 / 390 / 430 / 768 / 1024 / 1280 / 1440 / 1920, then a functional audit of auth, article lifecycle, founder, company, ranking, nomination, voting, search and media flows, fixing what it surfaces.

## Phase 7 — Seeding and DOT boundaries

- Seed the named builders, leaders and institutions plus the listed story concepts as editorial drafts with placeholder bodies. No invented quotes, funding, metrics or achievements; unverified fields are left blank or explicitly marked.
- Add nullable DOT reference fields (founder id, company id, vantage score, verification state) and a single service module boundary, unused for now, so DOT can be connected later without reshaping tables.

## Technical notes

- Everything stays under `/arise` in the existing app, on the existing auth and database; no new deployment or provider.
- Reads use public server functions with the anonymous client so pages stay server-renderable; writes go through authenticated server functions with role checks in the database.
- Roles remain in the separate roles table with `admin`, `editor`, `moderator`, `user`; admin routes keep the server-verified gate — the UI gate is never the only check.
- Lists are paginated at the query level with indexed ordering so directories scale past 10,000 rows.
