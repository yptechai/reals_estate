import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";
import { toPublicListing } from "@/modules/search/projector";
import { filterAndSortListings, type SearchFilterParams } from "@/modules/search/filters";
import { rupeesToPaise } from "@/shared/utils/money";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const store = getDemoStore();

  const parseRupeesParam = (key: string): number | undefined => {
    const raw = searchParams.get(key);
    if (!raw) return undefined;
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? rupeesToPaise(num) : undefined;
  };

  const parseIntParam = (key: string): number | undefined => {
    const raw = searchParams.get(key);
    if (!raw) return undefined;
    const num = Number(raw);
    return Number.isFinite(num) && num > 0 ? Math.round(num) : undefined;
  };

  const params: SearchFilterParams = {
    microMarket: searchParams.get("microMarket") || undefined,
    minBudgetPaise: parseRupeesParam("minBudget"),
    maxBudgetPaise: parseRupeesParam("maxBudget"),
    bhk: parseIntParam("bhk"),
    propertyType: searchParams.get("propertyType") || undefined,
    possessionStatus: searchParams.get("possessionStatus") || undefined,
    verifiedOnly: searchParams.get("verifiedOnly") === "true",
    minAreaSqft: parseIntParam("minArea"),
    maxAreaSqft: parseIntParam("maxArea"),
    sort: (searchParams.get("sort") as SearchFilterParams["sort"]) || "newest",
  };

  // Only published / under-offer listings are visible publicly.
  const published = store.listings
    .filter((l) => l.status === "PUBLISHED" || l.status === "UNDER_OFFER")
    .filter((l) => store.appSettings.enable_plots || l.propertyType !== "PLOT")
    .map(toPublicListing);

  const results = filterAndSortListings(published, params);

  return NextResponse.json({
    total: results.length,
    listings: results,
    microMarkets: store.microMarkets,
    enablePlots: store.appSettings.enable_plots,
  });
}
