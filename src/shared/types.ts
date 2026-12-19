export type Locale = "en" | "gu" | "hi";

export type UserRole =
  | "BUYER"
  | "SELLER"
  | "AGENT"
  | "ADMIN"
  | "SUPER_ADMIN";

export type SellerSubtype = "OWNER" | "BUILDER" | "BROKER";

export type KycStatus = "PENDING_KYC" | "APPROVED" | "REJECTED";

export type PropertyType = "FLAT" | "HOUSE" | "VILLA" | "PLOT";

export type FurnishingStatus = "UNFURNISHED" | "SEMI_FURNISHED" | "FURNISHED";

export type OwnershipType = "FREEHOLD" | "LEASEHOLD" | "CO_OPERATIVE_SOCIETY";

export type PossessionStatus = "READY" | "UNDER_CONSTRUCTION";

export type ListingStatus =
  | "DRAFT"
  | "PENDING_VERIFICATION"
  | "NEEDS_CHANGES"
  | "PUBLISHED"
  | "REJECTED"
  | "UNDER_OFFER"
  | "SOLD"
  | "EXPIRED";

export type VisitStatus =
  | "REQUESTED"
  | "CONFIRMED"
  | "COMPLETED"
  | "NO_SHOW"
  | "CANCELLED";

export type DealStage =
  | "INTERESTED"
  | "VISITED"
  | "NEGOTIATION"
  | "TOKEN_PAID"
  | "AGREEMENT_TO_SALE"
  | "REGISTERED"
  | "CLOSED_LOST";

export type ConsentPurpose =
  | "ACCOUNT"
  | "KYC"
  | "MARKETING"
  | "SAVED_SEARCH_ALERTS";

export type PartyType = "BUYER" | "SELLER";

export type InvoiceStatus = "DRAFT" | "ISSUED" | "PAID" | "CANCELLED";

export interface UserProfile {
  id: string;
  phone: string;
  email: string | null;
  name: string;
  role: UserRole;
  preferred_language: Locale;
  utm_source: string | null;
  anonymised_at: string | null;
  created_at: string;
}

export interface SellerProfile {
  user_id: string;
  subtype: SellerSubtype;
  company_name: string | null;
  rera_agent_no: string | null;
  kyc_status: KycStatus;
  kyc_notes: string | null;
  kyc_document_path: string | null;
  updated_at: string;
}

export interface MicroMarket {
  id: string;
  name: string;
  slug: string;
  description_en: string;
  description_gu: string;
  description_hi: string;
  avg_price_per_sqft_paise: number;
  stats_updated_at: string | null;
  is_active: boolean;
}

export interface CommissionSettings {
  id: string;
  seller_pct: number | null;
  buyer_pct: number | null;
  gst_pct: number | null;
  gstin: string | null;
  sac_code: string;
  company_name: string;
  company_address: string | null;
  company_state: string;
  updated_by: string | null;
  updated_at: string;
}

export interface AppSettings {
  id: string;
  stamp_duty_pct: number;
  registration_fee_pct: number;
  listing_expiry_days: number;
  min_listing_photos: number;
  visit_slots: string[];
  verification_checklist_items: string[];
  enable_plots: boolean;
  monthly_marketing_cost_paise: number;
  updated_by: string | null;
  updated_at: string;
}

export interface PublicListingSummary {
  id: string;
  title: string;
  property_type: PropertyType;
  bhk: number | null;
  carpet_area_sqft: number | null;
  super_area_sqft: number | null;
  price_paise: number;
  price_per_sqft_paise: number | null;
  society_name: string;
  micro_market_id: string;
  ownership_type: OwnershipType;
  possession_status: PossessionStatus;
  rera_no: string | null;
  seller_type: SellerSubtype;
  status: ListingStatus;
  verified: boolean;
  verified_at: string | null;
  is_demo: boolean;
  approx_lat: number | null;
  approx_lng: number | null;
  primary_photo_url: string | null;
  created_at: string;
}
