-- ============================================================
-- PropertyQ MVP — Migration 0002: Row Level Security Policies
-- Strict two-way contact privacy & private document isolation.
-- ============================================================

-- Security-definer helpers to avoid RLS recursion
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() in ('ADMIN', 'SUPER_ADMIN'), false);
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'SUPER_ADMIN', false);
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() in ('AGENT', 'ADMIN', 'SUPER_ADMIN'), false);
$$;

-- Enable RLS on ALL tables
alter table public.users enable row level security;
alter table public.seller_profiles enable row level security;
alter table public.rera_projects enable row level security;
alter table public.micro_markets enable row level security;
alter table public.agent_micro_markets enable row level security;
alter table public.listings enable row level security;
alter table public.listing_media enable row level security;
alter table public.listing_documents enable row level security;
alter table public.verification_checks enable row level security;
alter table public.shortlists enable row level security;
alter table public.saved_searches enable row level security;
alter table public.leads enable row level security;
alter table public.visits enable row level security;
alter table public.deals enable row level security;
alter table public.deal_events enable row level security;
alter table public.agreement_templates enable row level security;
alter table public.agreements enable row level security;
alter table public.commission_settings enable row level security;
alter table public.commission_settings_history enable row level security;
alter table public.app_settings enable row level security;
alter table public.invoices enable row level security;
alter table public.call_logs enable row level security;
alter table public.consents enable row level security;
alter table public.audit_log enable row level security;
alter table public.analytics_events enable row level security;

-- 1. users: self or staff ONLY (buyers NEVER see sellers; sellers NEVER see buyers)
create policy users_select_self_or_staff on public.users
  for select using (id = auth.uid() or public.is_staff());

create policy users_update_self_or_admin on public.users
  for update using (id = auth.uid() or public.is_admin())
  with check (
    (id = auth.uid() and role = public.current_user_role())
    or public.is_admin()
  );

create policy users_insert_self on public.users
  for insert with check (id = auth.uid() and role in ('BUYER', 'SELLER'));

-- 2. seller_profiles: seller sees self; staff sees all
create policy seller_profiles_select on public.seller_profiles
  for select using (user_id = auth.uid() or public.is_staff());

create policy seller_profiles_insert_self on public.seller_profiles
  for insert with check (user_id = auth.uid());

create policy seller_profiles_update on public.seller_profiles
  for update using (user_id = auth.uid() or public.is_admin());

-- 3. rera_projects: public read for listing display; seller manages own; admin edits all
create policy rera_projects_select_public on public.rera_projects
  for select using (true);

create policy rera_projects_write on public.rera_projects
  for all using (seller_id = auth.uid() or public.is_admin())
  with check (seller_id = auth.uid() or public.is_admin());

-- 4. micro_markets: public read; admin write
create policy micro_markets_select_public on public.micro_markets
  for select using (true);

create policy micro_markets_admin_write on public.micro_markets
  for all using (public.is_admin())
  with check (public.is_admin());

-- 5. agent_micro_markets: staff read; admin write
create policy agent_micro_markets_select on public.agent_micro_markets
  for select using (agent_id = auth.uid() or public.is_admin());

create policy agent_micro_markets_admin_write on public.agent_micro_markets
  for all using (public.is_admin())
  with check (public.is_admin());

-- 6. listings: buyers use public_listings view; raw table restricted to seller + staff
-- (raw table contains exact address & flat_number!)
create policy listings_select_owner_or_staff on public.listings
  for select using (seller_id = auth.uid() or public.is_staff());

create policy listings_insert_seller on public.listings
  for insert with check (seller_id = auth.uid());

create policy listings_update_owner_or_admin on public.listings
  for update using (seller_id = auth.uid() or public.is_admin())
  with check (seller_id = auth.uid() or public.is_admin());

-- 7. listing_media: public read for published listings; seller + staff full read/write
create policy listing_media_select on public.listing_media
  for select using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id
        and (l.status in ('PUBLISHED', 'UNDER_OFFER') or l.seller_id = auth.uid() or public.is_staff())
    )
  );

create policy listing_media_write on public.listing_media
  for all using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id and (l.seller_id = auth.uid() or public.is_admin())
    )
  );

-- 8. listing_documents: STRICTLY private — seller (own) + staff only. NEVER buyers!
create policy listing_documents_select on public.listing_documents
  for select using (
    public.is_staff() or exists (
      select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid()
    )
  );

create policy listing_documents_insert on public.listing_documents
  for insert with check (
    public.is_admin() or exists (
      select 1 from public.listings l where l.id = listing_id and l.seller_id = auth.uid()
    )
  );

-- 9. verification_checks: public read for published listings (transparency of Verified badge)
create policy verification_checks_select on public.verification_checks
  for select using (
    public.is_staff() or exists (
      select 1 from public.listings l
      where l.id = listing_id and (l.status in ('PUBLISHED', 'UNDER_OFFER') or l.seller_id = auth.uid())
    )
  );

create policy verification_checks_admin_write on public.verification_checks
  for all using (public.is_admin())
  with check (public.is_admin());

-- 10. shortlists: user manages own only
create policy shortlists_own on public.shortlists
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- 11. saved_searches: user manages own; admin read for alerts
create policy saved_searches_own on public.saved_searches
  for all using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- 12. leads: buyer sees own; assigned agent & admin see all (sellers do NOT see buyer_id directly)
create policy leads_select on public.leads
  for select using (
    buyer_id = auth.uid()
    or assigned_agent_id = auth.uid()
    or public.is_admin()
  );

create policy leads_insert_buyer on public.leads
  for insert with check (buyer_id = auth.uid() or public.is_staff());

create policy leads_update_staff on public.leads
  for update using (assigned_agent_id = auth.uid() or public.is_admin());

-- 13. visits: buyer sees own lead's visits; staff sees assigned/all
create policy visits_select on public.visits
  for select using (
    exists (
      select 1 from public.leads ld
      where ld.id = lead_id and (
        ld.buyer_id = auth.uid()
        or ld.assigned_agent_id = auth.uid()
        or public.is_admin()
      )
    )
  );

create policy visits_insert on public.visits
  for insert with check (
    exists (
      select 1 from public.leads ld
      where ld.id = lead_id and (ld.buyer_id = auth.uid() or public.is_staff())
    )
  );

create policy visits_update_staff on public.visits
  for update using (public.is_staff());

-- 14. deals: staff + buyer of lead (stage status only)
create policy deals_select on public.deals
  for select using (
    public.is_staff() or exists (
      select 1 from public.leads ld where ld.id = lead_id and ld.buyer_id = auth.uid()
    )
  );

create policy deals_write_staff on public.deals
  for all using (public.is_staff())
  with check (public.is_staff());

-- 15. deal_events: staff only (contains private proof_path & internal notes)
create policy deal_events_staff on public.deal_events
  for all using (public.is_staff())
  with check (public.is_staff());

-- 16. agreement_templates: public read; admin write
create policy agreement_templates_select on public.agreement_templates
  for select using (true);

create policy agreement_templates_admin on public.agreement_templates
  for all using (public.is_admin())
  with check (public.is_admin());

-- 17. agreements: user sees own; staff sees all
create policy agreements_select on public.agreements
  for select using (party_user_id = auth.uid() or public.is_staff());

create policy agreements_insert on public.agreements
  for insert with check (party_user_id = auth.uid());

-- 18. commission_settings & history: admin read/write only
create policy commission_settings_select on public.commission_settings
  for select using (public.is_admin());

create policy commission_settings_admin on public.commission_settings
  for all using (public.is_admin())
  with check (public.is_admin());

create policy commission_settings_history_admin on public.commission_settings_history
  for all using (public.is_admin())
  with check (public.is_admin());

-- 19. app_settings: public read (for calculator rates & feature flags); super_admin for feature flags / admin update
create policy app_settings_select on public.app_settings
  for select using (true);

create policy app_settings_admin_update on public.app_settings
  for update using (public.is_admin())
  with check (public.is_admin());

-- 20. invoices: admin full; buyer/seller see own party invoice via deal
create policy invoices_select on public.invoices
  for select using (
    public.is_admin()
    or (
      party_type = 'BUYER' and exists (
        select 1 from public.deals d
        join public.leads ld on ld.id = d.lead_id
        where d.id = deal_id and ld.buyer_id = auth.uid()
      )
    )
    or (
      party_type = 'SELLER' and exists (
        select 1 from public.deals d
        join public.listings l on l.id = d.listing_id
        where d.id = deal_id and l.seller_id = auth.uid()
      )
    )
  );

create policy invoices_admin_write on public.invoices
  for all using (public.is_admin())
  with check (public.is_admin());

-- 21. call_logs: staff only
create policy call_logs_staff on public.call_logs
  for all using (public.is_staff())
  with check (public.is_staff());

-- 22. consents: user sees/inserts own; admin sees all
create policy consents_select on public.consents
  for select using (user_id = auth.uid() or public.is_admin());

create policy consents_insert_self on public.consents
  for insert with check (user_id = auth.uid());

-- 23. audit_log: admin read only; insert via service/server
create policy audit_log_admin_select on public.audit_log
  for select using (public.is_admin());

create policy audit_log_staff_insert on public.audit_log
  for insert with check (actor_id = auth.uid() or public.is_admin());

-- 24. analytics_events: anyone can insert own event; admin read
create policy analytics_events_insert on public.analytics_events
  for insert with check (user_id is null or user_id = auth.uid());

create policy analytics_events_admin_select on public.analytics_events
  for select using (public.is_admin());

-- Storage policies for private buckets
create policy kyc_docs_owner_or_staff on storage.objects
  for select using (
    bucket_id = 'kyc-docs' and (
      public.is_staff() or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

create policy kyc_docs_owner_upload on storage.objects
  for insert with check (
    bucket_id = 'kyc-docs' and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy listing_docs_owner_or_staff on storage.objects
  for select using (
    bucket_id = 'listing-docs' and (
      public.is_staff() or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

create policy listing_docs_owner_upload on storage.objects
  for insert with check (
    bucket_id = 'listing-docs' and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy deal_proofs_staff_only on storage.objects
  for all using (bucket_id = 'deal-proofs' and public.is_staff())
  with check (bucket_id = 'deal-proofs' and public.is_staff());
