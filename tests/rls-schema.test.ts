import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("RLS & schema privacy checks", () => {
  const schemaSql = fs.readFileSync(
    path.resolve(__dirname, "../supabase/migrations/0001_initial_schema.sql"),
    "utf-8"
  );
  const rlsSql = fs.readFileSync(
    path.resolve(__dirname, "../supabase/migrations/0002_rls_policies.sql"),
    "utf-8"
  );

  it("keeps default commission seller_pct and buyer_pct NULL and ENABLE_PLOTS false", () => {
    expect(schemaSql).toContain("values ('default', null, null, 18.00, null, '9972'");
    expect(schemaSql).toContain("enable_plots boolean not null default false");
  });

  it("marks private storage buckets as public = false", () => {
    expect(schemaSql).toContain("('kyc-docs', 'kyc-docs', false)");
    expect(schemaSql).toContain("('listing-docs', 'listing-docs', false)");
    expect(schemaSql).toContain("('deal-proofs', 'deal-proofs', false)");
  });

  it("enables RLS on every core table", () => {
    const tables = [
      "users",
      "seller_profiles",
      "rera_projects",
      "micro_markets",
      "listings",
      "listing_media",
      "listing_documents",
      "verification_checks",
      "shortlists",
      "saved_searches",
      "leads",
      "visits",
      "deals",
      "deal_events",
      "agreement_templates",
      "agreements",
      "commission_settings",
      "commission_settings_history",
      "app_settings",
      "invoices",
      "call_logs",
      "consents",
      "audit_log",
      "analytics_events",
    ];
    for (const table of tables) {
      expect(rlsSql).toContain(`alter table public.${table} enable row level security;`);
    }
  });

  it("enforces two-way contact privacy and restricts public_listings view", () => {
    expect(rlsSql).toContain("create policy users_select_self_or_staff on public.users");
    expect(rlsSql).toContain("create policy listing_documents_select on public.listing_documents");
    expect(rlsSql).toContain("create policy deal_proofs_staff_only on storage.objects");
    expect(schemaSql).toContain("create or replace view public.public_listings as");
    expect(schemaSql).not.toMatch(/create or replace view public\.public_listings as[\s\S]*l\.flat_number,/);
  });
});
