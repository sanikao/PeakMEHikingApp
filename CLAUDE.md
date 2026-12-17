# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

> `AGENTS.md` is the generic Figma Make scaffold guide. Outside Figma Make two of its claims do not hold: the dev server is **not** already running locally, and `src/App.tsx` is not a stub (it is the app shell described below).

## Commands

Toolchain: Node 22 + pnpm 10 (`.mise.toml`).

- `pnpm install`
- `pnpm dev` — Vite on `$PORT` or 8443 (`strictPort`: fails if the port is busy)
- `pnpm build` / `pnpm preview`
- `pnpm format` — oxfmt
- Type check: `pnpm exec tsc --noEmit` (there is no lint script and no test suite)

`vite.config.ts` imports `.figma/make/site.json` and defines Figma Make plugins inline; keep the `.figma/` directory or the config will not load. Images are stored in Git LFS (`.gitattributes`).

## Environment and deploy

- Supabase settings come from `.env.local` (copy `.env.example`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SITE_URL`. `src/lib/supabase.ts` has hardcoded public fallbacks so the Figma Make preview works without `.env`. Only the publishable key belongs in the frontend; access control is Row Level Security.
- `.github/workflows/deploy-pages.yml` builds the **`dev`** branch on push and publishes it to GitHub Pages with `--base "/<repo>/"`. Auth emails (confirmation, password reset) link to `SITE_URL`, i.e. the Pages site, not localhost.
- Database schema lives in `supabase/migrations/` (tables, views like `groups_with_seats`, RPCs such as `create_group`, `join_group`, `leave_group`, `update_group`, `delete_group`, `profile_stats`, plus seed data). Schema changes go in a new timestamped migration file.
- The AI assistant (`screens/Assistant.tsx`) calls the Supabase Edge Function `supabase/functions/ai-assistant` (Deno) through `supabase.functions.invoke`. It adds a live Open-Meteo forecast as context and enforces a daily per-user limit through the `ai_usage` table. Model keys exist only as Supabase secrets (`GEMINI_API_KEY` with model fallbacks, or `ANTHROPIC_API_KEY`; optional `GEMINI_MODEL`, `ANTHROPIC_MODEL`, `AI_DAILY_LIMIT`), never in the frontend.

## What this is

PeakME is a mobile hiking app for Kyrgyzstan's mountains, built as a phone-sized React prototype. UI copy is Russian-first with English and Kyrgyz translations. It is a hybrid of a backend and mock data:

- **Supabase** (`@supabase/supabase-js`): email/password auth, profiles, follows, hiking plans (trips), hiking groups and membership, group chat (realtime).
- **Static mock data** (`src/app/data.ts`): mountains with routes, elevation profiles and risk, weekly weather, reviews, photos, date helpers, `buildPlan`. `TODAY` is the real local date (midnight); the database checks dates with `kg_today()` (Bishkek time). Weather in `weekWeather` is mock data that `weatherFor` maps onto the days after `TODAY`. Mountain ids from `data.ts` are the keys the database rows reference (e.g. `mountain_routes.mountain_id`).
- **localStorage** (`peakme.*` keys) for UI preferences via `usePersisted`; the Supabase session is stored under `peakme.auth`.

## Architecture

**Provider tree (`src/App.tsx`).** `ThemeProvider → AuthProvider → LangProvider`, and inside the main phase `TripsProvider key={user.id}` so data of different accounts never mixes.

**Phone frame and phase machine (`src/App.tsx`).** On desktop `App` renders a scaled 390×844 phone bezel; on real phones it goes full screen (`?frame=1` / `?frame=0` force either). `Prototype` moves through phases `splash → onboarding → auth → check | forgot → main`, plus `link` (an email link opened the app; parsed once by `takeAuthLinkFromUrl` in `EmailLink.tsx`) and `newpw` (password recovery). Phase follows auth state in an effect: a user switches to `main`, losing the user returns to `onboarding`. A stored session skips straight to `main` with the `Launch` animation overlay.

**Auth (`src/app/auth.tsx`).** Wraps Supabase auth (sign up, sign in, OTP and `token_hash` verification, resend, reset, update password, sign out) and the current user's profile. Actions return `AuthResult` with an i18n `TKey` for errors (`authErrorKey`). `queryProfiles` retries with base columns if the `nick`/`city` migration is not applied (Postgres error `42703`); keep that fallback when touching profile queries.

**Data modules.** `trips.tsx` (trips and groups, merged into UI shapes; mutations go through RPCs), `social.ts` (people search, profile stats, follows), `chat.ts` (`useGroupChat`: initial load plus a realtime channel on `group_messages`). Some user-facing error strings here are hardcoded Russian.

**Navigation (`src/app/nav.tsx`).** No router: a `Tab` (five tab screens with the floating `TabBar`) plus a stack of `Route` entries pushed over the tabs with `push()` / `back()`, each rendered in `App.tsx` as a full-screen slide-in layer. To add a pushed screen: add a variant to the `Route` union, then a branch in the stack render chain in `App.tsx`. The `placeholder` route stubs unbuilt sections. `NavContext` also carries status-bar tone (`setStatusTone` for screens with a hero photo, `setHomeTone`), `reportScroll` (hides the tab bar on scroll down), saved mountains (`useSavedMountains` in `saved.ts`, table `saved_mountains`) and `logout`.

**i18n (`src/app/i18n.tsx`).** One `dict` mapping each key to a `[ru, en, ky]` tuple, checked with `satisfies`. Use `const { t } = useLang()`; new keys need all three languages. Some screens still hardcode Russian.

**UI kit (`src/app/ui.tsx`).** Shared primitives (`cx`, `Button`, `IconButton`, `Chip`, `BottomSheet`, `Segmented`, `Toggle`, `RiskBadge`, `DifficultyBadge`, `ElevationProfile`, `Photo`, `StatusBar`, `AIFab`, …); composite cards in `components/cards.tsx`. Reuse these before writing new ones. Icons come from `lucide-react`.

**Styling.** Design tokens are in the Tailwind v4 `@theme` block in `src/index.css`: colors (`bg`, `surface`, `ink`, `ink-2`, `primary`, `sage`, `fill`, `hair`, `risk-*`, `sos`), the text scale (`text-display`, `text-h1`, `text-section`, `text-caption`, …), radii and shadows. Dark mode is a custom variant on a `.dark` class applied in `App.tsx`; the `.dark` block redefines the color tokens, so token classes adapt automatically. Prefer tokens over raw hex. Custom keyframes (`fadeIn`, `slideIn`, `fadeUp`, …) also live in `index.css`.

## Git

Work happens on `dev` (which deploys); `main` is the PR target.
