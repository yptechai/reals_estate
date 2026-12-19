/**
 * PropertyQ DEMO Seed Script
 * Usage: npm run seed
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in environment.
 * All data created by this script is clearly marked as DEMO and contains NO real personal data.
 */
import { createClient } from "@supabase/supabase-js";
import {
  SEED_AGREEMENT_TEMPLATES,
  SEED_LISTINGS,
  SEED_MICRO_MARKETS,
  SEED_USERS,
} from "./seed-data";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Copy .env.example to .env.local and fill Supabase credentials before seeding."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function runSeed() {
  console.log("Seeding PropertyQ DEMO data...");

  // 1. Seed users via Supabase Auth Admin API
  const userIds = new Map<string, string>();
  for (const u of SEED_USERS) {
    const { data: listData } = await supabase.auth.admin.listUsers();
    const existing = listData?.users.find((au) => au.phone === u.phone || au.email === u.email);
    let userId = existing?.id;

    if (!userId) {
      const { data: created, error } = await supabase.auth.admin.createUser({
        phone: u.phone,
        email: u.email,
        phone_confirm: true,
        email_confirm: true,
        user_metadata: { name: u.name, role: u.role, is_demo: true },
      });
      if (error || !created.user) {
        throw new Error(`Failed to create user ${u.key}: ${error?.message}`);
      }
      userId = created.user.id;
    }
    userIds.set(u.key, userId);

    await supabase.from("users").upsert(
      {
        id: userId,
        phone: u.phone,
        email: u.email,
        name: u.name,
        role: u.role,
        preferred_language: "en",
      },
      { onConflict: "id" }
    );

    if (u.role === "SELLER" && u.sellerSubtype) {
      await supabase.from("seller_profiles").upsert(
        {
          user_id: userId,
          subtype: u.sellerSubtype,
          company_name: u.companyName ?? null,
          rera_agent_no: u.reraAgentNo ?? null,
          kyc_status: "APPROVED",
          kyc_notes: "DEMO seed seller pre-approved.",
        },
        { onConflict: "user_id" }
      );
    }
  }

  // 2. Seed micro-markets
  const marketIds = new Map<string, string>();
  for (const mm of SEED_MICRO_MARKETS) {
    const { data, error } = await supabase
      .from("micro_markets")
      .upsert(
        {
          name: mm.name,
          slug: mm.slug,
          description_en: mm.description_en,
          description_gu: mm.description_gu,
          description_hi: mm.description_hi,
          avg_price_per_sqft_paise: mm.avgPricePerSqftPaise,
          stats_updated_at: new Date().toISOString(),
          sort_order: mm.sortOrder,
          is_active: true,
        },
        { onConflict: "slug" }
      )
      .select("id")
      .single();

    if (error || !data) {
      throw new Error(`Failed to upsert micro-market ${mm.slug}: ${error?.message}`);
    }
    marketIds.set(mm.slug, data.id);
  }

  // 3. Assign agents to micro-markets (round-robin pool)
  const agent1Id = userIds.get("agent_1")!;
  const agent2Id = userIds.get("agent_2")!;
  for (let i = 0; i < SEED_MICRO_MARKETS.length; i++) {
    const mmId = marketIds.get(SEED_MICRO_MARKETS[i].slug)!;
    await supabase.from("agent_micro_markets").upsert(
      [
        { agent_id: agent1Id, micro_market_id: mmId },
        { agent_id: agent2Id, micro_market_id: mmId },
      ],
      { onConflict: "agent_id,micro_market_id" }
    );
  }

  // 4. Seed agreement templates (placeholder)
  for (const tpl of SEED_AGREEMENT_TEMPLATES) {
    await supabase.from("agreement_templates").upsert(tpl, {
      onConflict: "type,version",
    });
  }

  // 5. Seed 20 DEMO listings
  const adminId = userIds.get("admin")!;
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();

  for (const item of SEED_LISTINGS) {
    const sellerId = userIds.get(item.sellerKey)!;
    const mmId = marketIds.get(item.microMarketSlug)!;
    const mmSeed = SEED_MICRO_MARKETS.find((m) => m.slug === item.microMarketSlug)!;

    let reraProjectId: string | null = null;
    if (item.reraNo) {
      const { data: rp } = await supabase
        .from("rera_projects")
        .upsert(
          {
            seller_id: sellerId,
            project_name: item.societyName,
            rera_no: item.reraNo,
            last_checked_at: new Date().toISOString(),
            checked_by: adminId,
          },
          { onConflict: "seller_id,rera_no" }
        )
        .select("id")
        .single();
      reraProjectId = rp?.id ?? null;
    }

    const { data: existingListing } = await supabase
      .from("listings")
      .select("id")
      .eq("title", item.title)
      .maybeSingle();

    if (existingListing) continue;

    const { data: listing, error } = await supabase
      .from("listings")
      .insert({
        seller_id: sellerId,
        property_type: item.propertyType,
        title: item.title,
        bhk: item.bhk,
        carpet_area_sqft: item.carpetAreaSqft,
        super_area_sqft: item.superAreaSqft,
        price_paise: item.pricePaise,
        floor: item.floor,
        total_floors: item.totalFloors,
        age_years: item.ageYears,
        furnishing: item.furnishing,
        facing: item.facing,
        parking: item.parking,
        society_name: item.societyName,
        micro_market_id: mmId,
        address: `DEMO Address, ${item.societyName}, ${mmSeed.name}, Surat`,
        flat_number: "DEMO-PRIVATE-101",
        lat: mmSeed.lat,
        lng: mmSeed.lng,
        ownership_type: item.ownershipType,
        possession_status: item.possessionStatus,
        rera_project_id: reraProjectId,
        description_en: `DEMO residential sale listing in ${mmSeed.name}, Surat. Sample data only — not real inventory.`,
        description_gu: `DEMO રહેણાંક મિલકત વેચાણ લિસ્ટિંગ (${mmSeed.name}, સુરત). માત્ર નમૂના ડેટા.`,
        description_hi: `DEMO आवासीय बिक्री लिस्टिंग (${mmSeed.name}, सूरत)। केवल नमूना डेटा।`,
        status: item.verified ? "PUBLISHED" : "PENDING_VERIFICATION",
        verified: item.verified,
        verified_at: item.verified ? new Date().toISOString() : null,
        expires_at: item.verified ? expiresAt : null,
        is_demo: true,
      })
      .select("id")
      .single();

    if (error || !listing) {
      throw new Error(`Failed to insert listing ${item.title}: ${error?.message}`);
    }

    // 5 placeholder photo records per listing
    const photos = Array.from({ length: 5 }, (_, p) => ({
      listing_id: listing.id,
      url: `/images/demo-placeholder-${(p % 3) + 1}.svg`,
      type: "PHOTO",
      alt_text: `DEMO photo ${p + 1} for ${item.societyName}`,
      sort_order: p,
    }));
    await supabase.from("listing_media").insert(photos);
  }

  console.log("Seed complete: 9 DEMO users, 11 micro-markets, 2 placeholder templates, 20 DEMO listings.");
}

runSeed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
