import type { PublicListingView } from "./projector";

export interface SearchFilterParams {
  microMarket?: string;
  minBudgetPaise?: number;
  maxBudgetPaise?: number;
  bhk?: number;
  propertyType?: string;
  possessionStatus?: string;
  verifiedOnly?: boolean;
  minAreaSqft?: number;
  maxAreaSqft?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "ppsf_asc" | "ppsf_desc";
}

export function filterAndSortListings(
  listings: PublicListingView[],
  params: SearchFilterParams
): PublicListingView[] {
  const filtered = listings.filter((l) => {
    if (params.microMarket && l.microMarketSlug !== params.microMarket) return false;
    if (params.minBudgetPaise !== undefined && l.pricePaise < params.minBudgetPaise) return false;
    if (params.maxBudgetPaise !== undefined && l.pricePaise > params.maxBudgetPaise) return false;
    if (params.bhk !== undefined && l.bhk !== params.bhk) return false;
    if (params.propertyType && l.propertyType !== params.propertyType) return false;
    if (params.possessionStatus && l.possessionStatus !== params.possessionStatus) return false;
    if (params.verifiedOnly && !l.verified) return false;
    const area = l.carpetAreaSqft ?? l.superAreaSqft ?? 0;
    if (params.minAreaSqft !== undefined && area < params.minAreaSqft) return false;
    if (params.maxAreaSqft !== undefined && area > params.maxAreaSqft) return false;
    return true;
  });

  const sorted = [...filtered];
  switch (params.sort) {
    case "price_asc":
      sorted.sort((a, b) => a.pricePaise - b.pricePaise);
      break;
    case "price_desc":
      sorted.sort((a, b) => b.pricePaise - a.pricePaise);
      break;
    case "ppsf_asc":
      sorted.sort((a, b) => (a.pricePerSqftPaise ?? 0) - (b.pricePerSqftPaise ?? 0));
      break;
    case "ppsf_desc":
      sorted.sort((a, b) => (b.pricePerSqftPaise ?? 0) - (a.pricePerSqftPaise ?? 0));
      break;
    case "newest":
    default:
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
  }

  return sorted;
}
