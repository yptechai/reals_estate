import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const marketFilter = searchParams.get("microMarket") || "";
  const store = getDemoStore();

  const listings = marketFilter
    ? store.listings.filter((l) => l.microMarketSlug === marketFilter)
    : store.listings;
  const leads = marketFilter
    ? store.leads.filter((ld) => ld.microMarketSlug === marketFilter)
    : store.leads;
  const deals = marketFilter
    ? store.deals.filter((d) => d.microMarketSlug === marketFilter)
    : store.deals;

  const verifiedListings = listings.filter((l) => l.verified).length;
  const publishedListings = listings.filter((l) => l.status === "PUBLISHED").length;
  const pendingListings = listings.filter((l) => l.status === "PENDING_VERIFICATION").length;

  const listingsBySellerType: Record<string, number> = {};
  for (const l of listings) {
    listingsBySellerType[l.sellerType] = (listingsBySellerType[l.sellerType] ?? 0) + 1;
  }

  const dealsByStage: Record<string, number> = {};
  for (const d of deals) {
    dealsByStage[d.stage] = (dealsByStage[d.stage] ?? 0) + 1;
  }

  const visitsTotal = store.visits.length;
  const visitsConfirmed = store.visits.filter((v) => v.status === "CONFIRMED").length;
  const visitsCompleted = store.visits.filter((v) => v.status === "COMPLETED").length;
  const visitsNoShow = store.visits.filter((v) => v.status === "NO_SHOW").length;
  const noShowRatePct =
    visitsTotal > 0 ? Math.round((visitsNoShow / visitsTotal) * 1000) / 10 : 0;

  const invoicedPaise = store.invoices.reduce((sum, i) => sum + i.totalPaise, 0);
  const collectedPaise = store.invoices
    .filter((i) => i.status === "PAID")
    .reduce((sum, i) => sum + i.totalPaise, 0);

  const costPerVerifiedListingPaise =
    verifiedListings > 0
      ? Math.round(store.appSettings.monthly_marketing_cost_paise / verifiedListings)
      : 0;

  const agentWorkload = store.agents.map((a) => ({
    agentId: a.id,
    agentName: a.name,
    leads: leads.filter((ld) => ld.assignedAgentId === a.id).length,
    visits: store.visits.filter((v) => v.agentId === a.id).length,
    activeDeals: deals.filter(
      (d) => d.agentId === a.id && d.stage !== "REGISTERED" && d.stage !== "CLOSED_LOST"
    ).length,
  }));

  return NextResponse.json({
    microMarkets: store.microMarkets.map((m) => ({ slug: m.slug, name: m.name })),
    listings: {
      total: listings.length,
      verified: verifiedListings,
      published: publishedListings,
      pending: pendingListings,
      bySellerType: listingsBySellerType,
    },
    visits: {
      total: visitsTotal,
      confirmed: visitsConfirmed,
      completed: visitsCompleted,
      noShow: visitsNoShow,
      noShowRatePct,
    },
    leadsCount: leads.length,
    deals: {
      total: deals.length,
      byStage: dealsByStage,
      closedWon: deals.filter((d) => d.stage === "REGISTERED").length,
      closedLost: deals.filter((d) => d.stage === "CLOSED_LOST").length,
    },
    commissions: {
      invoicedPaise,
      collectedPaise,
      invoiceCount: store.invoices.length,
    },
    costPerVerifiedListingPaise,
    agentWorkload,
    agreementsAccepted: store.agreements.length,
  });
}
