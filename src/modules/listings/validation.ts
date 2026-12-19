import { z } from "zod";
import type { KycStatus, ListingStatus, PropertyType, SellerSubtype } from "@/shared/types";

/**
 * Blocks full 12-digit Aadhaar numbers from being entered in free-text KYC fields.
 */
const AADHAAR_REGEX = /\b\d{4}\s?\d{4}\s?\d{4}\b/;

export const sellerOnboardingSchema = z
  .object({
    subtype: z.enum(["OWNER", "BUILDER", "BROKER"]),
    name: z.string().trim().min(2, "Full name is required.").max(120),
    email: z.string().trim().email("Enter a valid email address."),
    city: z.string().trim().min(2).max(60).default("Surat"),
    companyName: z.string().trim().max(160).optional().nullable(),
    reraProjectNo: z.string().trim().max(80).optional().nullable(),
    reraAgentNo: z.string().trim().max(80).optional().nullable(),
    kycDocType: z.enum(["PAN", "PASSPORT", "VOTER_ID", "DRIVING_LICENSE", "OTHER_GOVT_ID"]),
    kycDocFileName: z.string().trim().min(1, "KYC document file is required."),
    kycNotes: z.string().trim().max(400).optional().nullable(),
    consentKyc: z.boolean().refine((v) => v === true, {
      message: "KYC processing consent is required under DPDP notice.",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.subtype === "BUILDER") {
      if (!data.companyName || data.companyName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["companyName"],
          message: "Builders must enter a company name.",
        });
      }
      if (!data.reraProjectNo || data.reraProjectNo.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["reraProjectNo"],
          message: "Builders must enter at least one RERA project number.",
        });
      }
    }
    if (data.subtype === "BROKER") {
      if (!data.reraAgentNo || data.reraAgentNo.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["reraAgentNo"],
          message: "Brokers must enter a RERA agent registration number.",
        });
      }
    }
    if (data.kycNotes && AADHAAR_REGEX.test(data.kycNotes)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["kycNotes"],
        message: "Do NOT enter full 12-digit Aadhaar numbers.",
      });
    }
    if (AADHAAR_REGEX.test(data.kycDocFileName)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["kycDocFileName"],
        message: "File name must not contain a full 12-digit Aadhaar number.",
      });
    }
  });

export const plotFieldsSchema = z.object({
  plotAreaSqYd: z.number().positive(),
  plotAreaSqM: z.number().positive(),
  landUseStatus: z.string().trim().min(2).max(100),
  surveyOrBlockNo: z.string().trim().min(1).max(80),
  tpOrFinalPlotNo: z.string().trim().min(1).max(80),
  titleDocNote: z.string().trim().max(300).optional(),
});

export const listingCreateSchema = z.object({
  propertyType: z.enum(["FLAT", "HOUSE", "VILLA", "PLOT"]),
  title: z.string().trim().min(5).max(160),
  bhk: z.number().int().min(1).max(10).nullable().optional(),
  carpetAreaSqft: z.number().int().positive().nullable().optional(),
  superAreaSqft: z.number().int().positive().nullable().optional(),
  priceRupees: z.number().positive("Asking price must be positive."),
  floor: z.number().int().min(0).max(100).nullable().optional(),
  totalFloors: z.number().int().min(1).max(100).nullable().optional(),
  ageYears: z.number().int().min(0).max(100).nullable().optional(),
  furnishing: z.enum(["UNFURNISHED", "SEMI_FURNISHED", "FURNISHED"]).nullable().optional(),
  facing: z.string().trim().max(40).optional().nullable(),
  parking: z.string().trim().max(80).optional().nullable(),
  societyName: z.string().trim().min(2).max(120),
  microMarketSlug: z.string().trim().min(1),
  address: z.string().trim().min(5).max(300),
  flatNumber: z.string().trim().max(40).optional().nullable(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  ownershipType: z.enum(["FREEHOLD", "LEASEHOLD", "CO_OPERATIVE_SOCIETY"]),
  possessionStatus: z.enum(["READY", "UNDER_CONSTRUCTION"]),
  reraNo: z.string().trim().max(80).optional().nullable(),
  descriptionEn: z.string().trim().min(10).max(2000),
  descriptionGu: z.string().trim().max(2000).optional().default(""),
  descriptionHi: z.string().trim().max(2000).optional().default(""),
  photos: z.array(z.string().trim().min(1)).default([]),
  privateDocs: z
    .array(
      z.object({
        docType: z.string().trim().min(2).max(60),
        fileName: z.string().trim().min(1).max(160),
      })
    )
    .default([]),
  plotFields: plotFieldsSchema.nullable().optional(),
  acceptSellerTerms: z.boolean().default(false),
  termsOtpCode: z.string().trim().optional(),
});

export interface PublishGateInput {
  sellerKycStatus: KycStatus;
  sellerSubtype: SellerSubtype;
  propertyType: PropertyType;
  possessionStatus: "READY" | "UNDER_CONSTRUCTION";
  reraNo: string | null | undefined;
  photoCount: number;
  minPhotos: number;
  sellerTermsAccepted: boolean;
  enablePlots: boolean;
}

export interface PublishGateResult {
  canSubmit: boolean;
  reasons: string[];
}

export function evaluateListingPublishGates(input: PublishGateInput): PublishGateResult {
  const reasons: string[] = [];

  if (input.propertyType === "PLOT" && !input.enablePlots) {
    reasons.push("Plot listings are currently disabled by feature flag (ENABLE_PLOTS is OFF).");
  }
  if (input.sellerKycStatus !== "APPROVED") {
    reasons.push("Seller KYC must be APPROVED before submitting for verification.");
  }
  if (!input.sellerTermsAccepted) {
    reasons.push("Seller brokerage terms must be accepted before submission.");
  }
  if (input.photoCount < input.minPhotos) {
    reasons.push(`At least ${input.minPhotos} photos are required (currently ${input.photoCount}).`);
  }
  if (
    (input.sellerSubtype === "BUILDER" || input.possessionStatus === "UNDER_CONSTRUCTION") &&
    (!input.reraNo || input.reraNo.trim().length < 4)
  ) {
    reasons.push("RERA project number is required for builder or under-construction listings.");
  }

  return {
    canSubmit: reasons.length === 0,
    reasons,
  };
}

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  DRAFT: "Draft",
  PENDING_VERIFICATION: "Pending Verification",
  NEEDS_CHANGES: "Needs Changes",
  PUBLISHED: "Published",
  REJECTED: "Rejected",
  UNDER_OFFER: "Under Offer",
  SOLD: "Sold",
  EXPIRED: "Expired",
};
