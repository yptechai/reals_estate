# PropertyQ — MVP (Surat, Gujarat)

Hyperlocal, broker-led residential property **SALE-only** marketplace for Surat, Gujarat, India.

> **Status:** All MVP phases (Phase 0 through Phase 4) are complete and passing `typecheck`, `test`, and `build`.

## Tech Stack
- **Frontend:** Next.js 15 (App Router), TypeScript, Tailwind CSS v4 (mobile-first, WCAG AA focus styles, Gujarati & Devanagari system font stack)
- **Backend / DB:** Supabase (PostgreSQL, Auth with phone OTP, private Storage buckets, Row Level Security)
- **Maps:** Leaflet + OpenStreetMap free tiles (approximate pins only; no paid map API)
- **PDF Invoices:** `pdf-lib` (pure-JS server-side A4 GST invoice PDF generation)
- **Validation & Tests:** Zod + Vitest

## Architecture / Modules
- `src/modules/auth` — pluggable SMS OTP interface (`MockSmsProvider`), `+91` phone/OTP/consent validation, RBAC helpers
- `src/modules/listings` — seller KYC onboarding validation (blocks full Aadhaar numbers), listing wizard schema, publish gates
- `src/modules/verification` — configurable checklist evaluator (`Verified` only when all items pass)
- `src/modules/search` — privacy-safe public projector, filter/sort engine, settings-driven Stamp Duty & EMI calculators, Leaflet map, listing card
- `src/modules/visits` — click-to-WhatsApp (`wa.me`) reminder helper
- `src/modules/deals` — forward-only deal state machine with mandatory notes and proof uploads from `TOKEN_PAID` onward
- `src/modules/invoices` — commission + GST integer-paise calculator (blocked until settings configured) and `pdf-lib` PDF generator
- `src/modules/admin` — commission settings, app settings/feature flags, agreement template validation
- `src/shared/i18n` — English (`en`), Gujarati (`gu`, machine-draft), and Hindi (`hi`, machine-draft) dictionaries
- `src/shared/store/demo-store.ts` — in-memory demo store for instant local testing without live Supabase credentials

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment variables:
   ```bash
   cp .env.example .env.local
   ```
3. (For live Supabase) Apply migrations in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_policies.sql`
4. (For live Supabase) Seed DEMO data (requires `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`):
   ```bash
   npm run seed
   ```
5. Run locally:
   ```bash
   npm run dev
   ```
6. Verify:
   ```bash
   npm run typecheck
   npm test
   npm run build
   ```

## Environment Variables (`.env.example`)
| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | Base URL for SEO sitemap & redirects |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | Default UI language (`en`, `gu`, `hi`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key (seed script / admin tasks) |
| `SMS_PROVIDER` | `mock` for dev, pluggable adapter for production |
| `SMS_API_KEY`, `SMS_SENDER_ID` | Production SMS OTP provider credentials |
| `EMAIL_PROVIDER`, `EMAIL_API_KEY`, `EMAIL_FROM` | Transactional email config |
| `CRON_SECRET` | Bearer secret protecting `/api/cron/*` endpoints |
| `ENABLE_PLOTS` | Env fallback (DB `app_settings.enable_plots` defaults `false`) |

## Roles
- `BUYER` — search, shortlist, saved searches, book site visits, accept buyer brokerage terms
- `SELLER` (`OWNER` / `BUILDER` / `BROKER`) — KYC onboarding, create/submit listings, upload private docs, never sees buyer contact details
- `AGENT` — sees assigned visits, leads, call logs, deal pipeline Kanban, contact details of both sides
- `ADMIN` — verification queue, seller KYC, invoices, settings, templates, KPIs, audit log
- `SUPER_ADMIN` — all admin capabilities plus admin/feature-flag governance

## Seed & DEMO Data
Running `npm run seed` creates **strictly synthetic DEMO data** (no real personal data):
- 1 `SUPER_ADMIN`, 1 `ADMIN`, 2 `AGENT`, 3 `SELLER` (`OWNER`, `BUILDER`, `BROKER`), 2 `BUYER` (all `.example.com` emails and `+9190000000xx` numbers)
- 11 Surat micro-markets: Vesu, VIP Road (Vesu), Pal, Adajan, Piplod, City Light, Althan, Bhimrad, Palanpur, Jahangir Pura, Dindoli
- 2 `PLACEHOLDER` agreement templates (`SELLER`, `BUYER`)
- 20 `[DEMO]` listings with local placeholder SVGs in `public/images/`

## Settings to Configure Before Launch (`/admin/settings`)
- `seller_pct` and `buyer_pct` (default **empty / NULL** — invoice generation is strictly blocked until set)
- `gstin` (default **empty / NULL** — invoice generation is strictly blocked until set)
- `gst_pct` (default `18.00`) and `sac_code` (default `9972`)
- `stamp_duty_pct` (default `4.90`) and `registration_fee_pct` (default `1.00`)
- `listing_expiry_days` (default `90`), `min_listing_photos` (default `5`), `visit_slots`
- `enable_plots` (default `false` — keep OFF until legal checks are ready)

## Pre-Launch Checklist
- [ ] Founder obtains **Gujarat RERA real estate agent registration** and adds number to legal/footer pages
- [ ] Lawyer replaces all `PLACEHOLDER` text: Terms of Use, DPDP Privacy Notice, Seller & Buyer Brokerage Terms
- [ ] Admin configures **GSTIN**, **seller commission %**, **buyer commission %**, legal entity name & address
- [ ] Replace `MockSmsProvider` with real DLT-approved Indian SMS OTP provider
- [ ] Configure transactional email provider for visit reminders & saved-search alerts
- [ ] Human review of Gujarati (`gu.ts`) and Hindi (`hi.ts`) machine-draft translations
- [ ] Configure scheduled cron triggers for `/api/cron/expire-listings` and `/api/cron/visit-reminders` with `CRON_SECRET`
- [ ] Run Supabase live RLS integration checks against staging DB

## DPDP Act Incident / Breach Response Steps
1. **Contain:** Revoke compromised credentials/keys (`SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, API keys) and rotate affected sessions.
2. **Assess:** Inspect `/admin/audit-log` (and `public.audit_log` in Postgres) to identify affected entities, time window, and user IDs.
3. **Export:** Export affected user records for internal legal/compliance review.
4. **Notify:** Follow legal counsel instructions for notifying affected Data Principals and the Data Protection Board of India under the DPDP Act, 2023 & Rules, 2025.
5. **Remediate:** Patch root cause, document timeline, and verify RLS/storage bucket privacy policies.

## Deployment Guide (Vercel + Supabase)
1. Create a Supabase project, run `0001_initial_schema.sql` and `0002_rls_policies.sql`.
2. Import the repository into Vercel.
3. Set all environment variables from `.env.example` in Vercel Project Settings.
4. Configure Vercel Cron Jobs (or external scheduler) to `POST /api/cron/expire-listings` (daily) and `POST /api/cron/visit-reminders` (hourly) with `Authorization: Bearer $CRON_SECRET`.
5. Run `npm run seed` once on staging only (do **not** seed demo listings into production).

## Key Assumptions & Known Limitations
- Local dev defaults to an in-memory `demo-store` so every screen and API route is testable without external credentials; production persistence wires directly to the Supabase migrations & RLS policies in `supabase/migrations/`.
- File uploads store metadata paths (`private://kyc-docs/...`, `private://listing-docs/...`, `private://deal-proofs/...`); wire signed-URL upload/download calls to Supabase private Storage buckets on production deployment.
- PDF invoices format INR amounts as `INR ` (ASCII) for compatibility with `pdf-lib`'s standard WinAnsi Helvetica font.
- Machine-draft Gujarati and Hindi translations are marked `MACHINE_DRAFT_NEEDS_HUMAN_REVIEW`.
- No payment gateway, native mobile apps, virtual tours, WhatsApp Business API, or buyer↔seller chat are included (per MVP out-of-scope rules).
