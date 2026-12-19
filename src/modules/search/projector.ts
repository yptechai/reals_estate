import type { DemoListingRecord } from "@/shared/store/demo-store";
import { calculatePricePerSqftPaise } from "@/shared/utils/money";
import type {
  FurnishingStatus,
  OwnershipType,
  PossessionStatus,
  PropertyType,
  SellerSubtype,
} from "@/shared/types";

/**
 * Privacy-safe public representation of a listing.
 * NEVER includes seller phone, email, exact flat number, exact address, or private documents.
 * Coordinates are rounded to 2 decimal places (~1 km approximation).
 */
export interface PublicListingView {
  id: string;
  title: string;
  propertyType: PropertyType;
  bhk: number | null;
  carpetAreaSqft: number | null;
  superAreaSqft: number | null;
  pricePaise: number;
  pricePerSqftPaise: number | null;
  floor: number | null;
  totalFloors: number | null;
  ageYears: number | null;
  furnishing: FurnishingStatus | null;
  facing: string | null;
  parking: string | null;
  societyName: string;
  microMarketSlug: string;
  microMarketName: string;
  ownershipType: OwnershipType;
  possessionStatus: PossessionStatus;
  reraNo: string | null;
  reraCheckedAt: string | null;
  sellerType: SellerSubtype;
  descriptionEn: string;
  descriptionGu: string;
  descriptionHi: string;
  photos: string[];
  verified: boolean;
  verifiedAt: string | null;
  checks: Array<{ item: string; passed: boolean; checkedAt: string }>;
  isDemo: boolean;
  approxLat: number | null;
  approxLng: number | null;
  createdAt: string;
}

function roundApproxCoord(val: number | null): number | null {
  if (val === null || !Number.isFinite(val)) return null;
  return Math.round(val * 100) / 100;
}

export function toPublicListing(record: DemoListingRecord): PublicListingView {
  const area = record.carpetAreaSqft ?? record.superAreaSqft ?? 0;
  return {
    id: record.id,
    title: record.title,
    propertyType: record.propertyType,
    bhk: record.bhk,
    carpetAreaSqft: record.carpetAreaSqft,
    superAreaSqft: record.superAreaSqft,
    pricePaise: record.pricePaise,
    pricePerSqftPaise: calculatePricePerSqftPaise(record.pricePaise, area),
    floor: record.floor,
    totalFloors: record.totalFloors,
    ageYears: record.ageYears,
    furnishing: record.furnishing,
    facing: record.facing,
    parking: record.parking,
    societyName: record.societyName,
    microMarketSlug: record.microMarketSlug,
    microMarketName: record.microMarketName,
    ownershipType: record.ownershipType,
    possessionStatus: record.possessionStatus,
    reraNo: record.reraNo,
    reraCheckedAt: record.reraCheckedAt,
    sellerType: record.sellerType,
    descriptionEn: record.descriptionEn,
    descriptionGu: record.descriptionGu,
    descriptionHi: record.descriptionHi,
    photos: record.photos,
    verified: record.verified,
    verifiedAt: record.verifiedAt,
    checks: record.checks.map((c) => ({
      item: c.item,
      passed: c.passed,
      checkedAt: c.checkedAt,
    })),
    isDemo: record.isDemo,
    approxLat: roundApproxCoord(record.lat),
    approxLng: roundApproxCoord(record.lng),
    createdAt: record.createdAt,
  };
}
