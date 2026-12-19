-- ============================================================
-- PropertyQ MVP — Migration 0001: Initial Schema
-- All money values are integer PAISE (INR * 100).
-- All timestamps use timestamptz (displayed in Asia/Kolkata).
-- ============================================================

create extension if not exists "pgcrypto";

-- Enums
create type public.user_role as enum (
  'BUYER', 'SELLER', 'AGENT', 'ADMIN', 'SUPER_ADMIN'
);

create type public.seller_subtype as enum ('OWNER', 'BUILDER', 'BROKER');
create type public.kyc_status as enum ('PENDING_KYC', 'APPROVED', 'REJECTED');
create type public.property_type as enum ('FLAT', 'HOUSE', 'VILLA', 'PLOT');
create type public.furnishing_status as enum ('UNFURNISHED', 'SEMI_FURNISHED', 'FURNISHED');
create type public.ownership_type as enum ('FREEHOLD', 'LEASEHOLD', 'CO_OPERATIVE_SOCIETY');
create type public.possession_status as enum ('READY', 'UNDER_CONSTRUCTION');

create type public.listing_status as enum (
  'DRAFT',
  'PENDING_VERIFICATION',
  'NEEDS_CHANGES',
  'PUBLISHED',
  'REJECTED',
  'UNDER_OFFER',
  'SOLD',
  'EXPIRED'
);

create type public.visit_status as enum (
  'REQUESTED', 'CONFIRMED', 'COMPLETED', 'NO_SHOW', 'CANCELLED'
);

create type public.deal_stage as enum (
  'INTERESTED',
  'VISITED',
  'NEGOTIATION',
  'TOKEN_PAID',
  'AGREEMENT_TO_SALE',
  'REGISTERED',
  'CLOSED_LOST'
);

create type public.consent_purpose as enum (
  'ACCOUNT', 'KYC', 'MARKETING', 'SAVED_SEARCH_ALERTS'
);

create type public.party_type as enum ('BUYER', 'SELLER');
create type public.invoice_status as enum ('DRAFT', 'ISSUED', 'PAID', 'CANCELLED');
create type public.call_direction as enum ('INBOUND', 'OUTBOUND');

-- 1. Users (mirrors auth.users; contact info protected via RLS)
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text not null unique,
  email text,
  name text not null default '',
  role public.user_role not null default 'BUYER',
  preferred_language text not null default 'en' check (preferred_language in ('en', 'gu', 'hi')),
  utm_source text,
  utm_medium text,
  utm_campaign text,
  anonymised_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Seller Profiles (no full Aadhaar stored anywhere)
create table public.seller_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  subtype public.seller_subtype not null,
  company_name text,
  rera_agent_no text,
  kyc_doc_type text,
  kyc_document_path text,
  kyc_status public.kyc_status not null default 'PENDING_KYC',
  kyc_notes text,
  reviewed_by uuid references public.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. RERA Projects
create table public.rera_projects (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.users(id) on delete cascade,
  project_name text not null,
  rera_no text not null,
  last_checked_at timestamptz,
  checked_by uuid references public.users(id),
  created_at timestamptz not null default now(),
  unique (seller_id, rera_no)
);

-- 4. Micro-markets (Surat only in MVP)
create table public.micro_markets (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description_en text not null default '',
  description_gu text not null default '',
  description_hi text not null default '',
  avg_price_per_sqft_paise bigint not null default 0,
  stats_updated_at timestamptz,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Agent micro-market assignments (for round-robin visit assignment)
create table public.agent_micro_markets (
  agent_id uuid not null references public.users(id) on delete cascade,
  micro_market_id uuid not null references public.micro_markets(id) on delete cascade,
  last_assigned_at timestamptz,
  primary key (agent_id, micro_market_id)
);

-- 6. Listings
create table public.listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.users(id) on delete restrict,
  property_type public.property_type not null,
  title text not null,
  bhk integer check (bhk is null or bhk >= 0),
  carpet_area_sqft integer check (carpet_area_sqft is null or carpet_area_sqft > 0),
  super_area_sqft integer check (super_area_sqft is null or super_area_sqft > 0),
  price_paise bigint not null check (price_paise > 0),
  floor integer,
  total_floors integer,
  age_years integer check (age_years is null or age_years >= 0),
  furnishing public.furnishing_status,
  facing text,
  parking text,
  society_name text not null,
  micro_market_id uuid not null references public.micro_markets(id),
  address text not null, -- exact address, NOT exposed publicly
  flat_number text,      -- NEVER exposed publicly
  lat double precision,
  lng double precision,
  ownership_type public.ownership_type not null default 'FREEHOLD',
  possession_status public.possession_status not null default 'READY',
  rera_project_id uuid references public.rera_projects(id),
  description_en text not null default '',
  description_gu text not null default '',
  description_hi text not null default '',
  status public.listing_status not null default 'DRAFT',
  review_comment text,
  verified boolean not null default false,
  verified_at timestamptz,
  expires_at timestamptz,
  last_reconfirmed_at timestamptz,
  is_demo boolean not null default false,
  plot_fields jsonb, -- gated by app_settings.enable_plots
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_listings_status_market on public.listings (status, micro_market_id);
create index idx_listings_seller on public.listings (seller_id);
create index idx_listings_price on public.listings (price_paise);

-- 7. Listing Media (public images)
create table public.listing_media (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  url text not null,
  type text not null default 'PHOTO' check (type in ('PHOTO', 'FLOORPLAN')),
  alt_text text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 8. Listing Documents (PRIVATE storage paths only)
create table public.listing_documents (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  doc_type text not null,
  private_path text not null,
  uploaded_by uuid references public.users(id),
  created_at timestamptz not null default now()
);

-- 9. Verification Checks
create table public.verification_checks (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  item text not null,
  passed boolean not null default false,
  checked_by uuid references public.users(id),
  checked_at timestamptz not null default now(),
  comment text,
  unique (listing_id, item)
);

-- 10. Shortlists
create table public.shortlists (
  user_id uuid not null references public.users(id) on delete cascade,
  listing_id uuid not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- 11. Saved Searches
create table public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null default 'Saved search',
  filters jsonb not null,
  alert_email text,
  active boolean not null default true,
  last_alerted_at timestamptz,
  created_at timestamptz not null default now()
);

-- 12. Leads
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.users(id) on delete restrict,
  listing_id uuid not null references public.listings(id) on delete restrict,
  assigned_agent_id uuid references public.users(id),
  source text not null default 'WEBSITE',
  status text not null default 'NEW',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. Visits
create table public.visits (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  slot_start timestamptz not null,
  status public.visit_status not null default 'REQUESTED',
  outcome text,
  interest_level integer check (interest_level is null or (interest_level >= 1 and interest_level <= 5)),
  notes text,
  reminder_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. Deals
create table public.deals (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete restrict,
  listing_id uuid not null references public.listings(id) on delete restrict,
  stage public.deal_stage not null default 'INTERESTED',
  agreed_price_paise bigint check (agreed_price_paise is null or agreed_price_paise > 0),
  agreed_price_approved_by uuid references public.users(id),
  agreed_price_approved_at timestamptz,
  lost_reason text,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  updated_at timestamptz not null default now()
);

-- 15. Deal Events (immutable stage transition log + proofs)
create table public.deal_events (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete cascade,
  from_stage public.deal_stage,
  to_stage public.deal_stage not null,
  note text not null,
  proof_path text, -- private bucket path
  created_by uuid not null references public.users(id),
  created_at timestamptz not null default now()
);

-- 16. Agreement Templates (versioned, lawyer-supplied placeholder text)
create table public.agreement_templates (
  id uuid primary key default gen_random_uuid(),
  type public.party_type not null,
  version text not null,
  body_en text not null,
  body_gu text not null,
  body_hi text not null,
  is_active boolean not null default true,
  active_from timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (type, version)
);

-- 17. Agreements (acceptance audit trail)
create table public.agreements (
  id uuid primary key default gen_random_uuid(),
  party_user_id uuid not null references public.users(id) on delete restrict,
  party_type public.party_type not null,
  template_version text not null,
  accepted_at timestamptz not null default now(),
  ip text,
  user_agent text,
  otp_verified boolean not null default false,
  listing_id uuid references public.listings(id),
  lead_id uuid references public.leads(id)
);

-- 18. Commission Settings (single row; seller_pct / buyer_pct default NULL!)
create table public.commission_settings (
  id text primary key default 'default' check (id = 'default'),
  seller_pct numeric(5,2) check (seller_pct is null or (seller_pct >= 0 and seller_pct <= 20)),
  buyer_pct numeric(5,2) check (buyer_pct is null or (buyer_pct >= 0 and buyer_pct <= 20)),
  gst_pct numeric(5,2) not null default 18.00 check (gst_pct >= 0 and gst_pct <= 50),
  gstin text,
  sac_code text not null default '9972',
  company_name text not null default 'PropertyQ',
  company_address text,
  company_state text not null default 'Gujarat',
  updated_by uuid references public.users(id),
  updated_at timestamptz not null default now()
);

create table public.commission_settings_history (
  id uuid primary key default gen_random_uuid(),
  snapshot jsonb not null,
  changed_by uuid references public.users(id),
  changed_at timestamptz not null default now()
);

-- 19. App Settings (stamp duty, slots, expiry, feature flags)
create table public.app_settings (
  id text primary key default 'default' check (id = 'default'),
  stamp_duty_pct numeric(5,2) not null default 4.90,
  registration_fee_pct numeric(5,2) not null default 1.00,
  listing_expiry_days integer not null default 90,
  min_listing_photos integer not null default 5,
  visit_slots jsonb not null default '["10:00","11:30","13:00","15:00","16:30","18:00"]'::jsonb,
  verification_checklist_items jsonb not null default '["owner_id_matches","ownership_doc_uploaded","rera_checked","photos_and_pin_plausible","price_sanity_checked","duplicate_check_passed"]'::jsonb,
  enable_plots boolean not null default false,
  monthly_marketing_cost_paise bigint not null default 0,
  updated_by uuid references public.users(id),
  updated_at timestamptz not null default now()
);

-- 20. Invoices (retained even if user requests DPDP deletion)
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  deal_id uuid not null references public.deals(id) on delete restrict,
  party_type public.party_type not null,
  party_name text not null,
  base_amount_paise bigint not null check (base_amount_paise >= 0),
  gst_pct numeric(5,2) not null,
  gst_amount_paise bigint not null check (gst_amount_paise >= 0),
  total_paise bigint not null check (total_paise >= 0),
  sac_code text not null,
  place_of_supply text not null default 'Gujarat (24)',
  number text not null unique,
  pdf_path text,
  status public.invoice_status not null default 'ISSUED',
  paid_at timestamptz,
  payment_mode text,
  payment_ref text,
  created_at timestamptz not null default now(),
  unique (deal_id, party_type)
);

-- 21. Call Logs
create table public.call_logs (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  agent_id uuid not null references public.users(id),
  direction public.call_direction not null,
  summary text not null,
  created_at timestamptz not null default now()
);

-- 22. Consents (DPDP Act 2023)
create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  purpose public.consent_purpose not null,
  granted boolean not null,
  notice_version text not null default 'v1.0-placeholder',
  timestamp timestamptz not null default now()
);

-- 23. Audit Log (append-only, retained for compliance)
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.users(id),
  action text not null,
  entity text not null,
  entity_id text,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

-- 24. Analytics Events (for admin KPIs and UTM attribution)
create table public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id),
  event_name text not null,
  micro_market_id uuid references public.micro_markets(id),
  listing_id uuid references public.listings(id),
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- 25. Privacy-safe public listings view
-- NEVER exposes seller phone, email, exact flat_number, or exact address.
-- Map coordinates are rounded to ~1 km precision (2 decimal places).
create or replace view public.public_listings as
select
  l.id,
  l.title,
  l.property_type,
  l.bhk,
  l.carpet_area_sqft,
  l.super_area_sqft,
  l.price_paise,
  case
    when coalesce(l.carpet_area_sqft, l.super_area_sqft, 0) > 0
      then round(l.price_paise::numeric / coalesce(l.carpet_area_sqft, l.super_area_sqft))::bigint
    else null
  end as price_per_sqft_paise,
  l.floor,
  l.total_floors,
  l.age_years,
  l.furnishing,
  l.facing,
  l.parking,
  l.society_name,
  l.micro_market_id,
  l.ownership_type,
  l.possession_status,
  rp.rera_no,
  rp.last_checked_at as rera_last_checked_at,
  sp.subtype as seller_type,
  l.description_en,
  l.description_gu,
  l.description_hi,
  l.status,
  l.verified,
  l.verified_at,
  l.is_demo,
  case when l.lat is not null then round(l.lat::numeric, 2)::double precision else null end as approx_lat,
  case when l.lng is not null then round(l.lng::numeric, 2)::double precision else null end as approx_lng,
  l.plot_fields,
  l.created_at
from public.listings l
left join public.seller_profiles sp on sp.user_id = l.seller_id
left join public.rera_projects rp on rp.id = l.rera_project_id
where l.status in ('PUBLISHED', 'UNDER_OFFER');

-- Storage Buckets (private buckets for KYC, listing docs, deal proofs)
insert into storage.buckets (id, name, public)
values
  ('listing-media', 'listing-media', true),
  ('kyc-docs', 'kyc-docs', false),
  ('listing-docs', 'listing-docs', false),
  ('deal-proofs', 'deal-proofs', false)
on conflict (id) do nothing;

-- Default single-row settings placeholders (commission rates intentionally NULL!)
insert into public.commission_settings (id, seller_pct, buyer_pct, gst_pct, gstin, sac_code, company_name, company_state)
values ('default', null, null, 18.00, null, '9972', 'PropertyQ', 'Gujarat')
on conflict (id) do nothing;

insert into public.app_settings (id)
values ('default')
on conflict (id) do nothing;
