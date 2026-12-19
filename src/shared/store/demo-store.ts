import {
  SEED_AGREEMENT_TEMPLATES,
  SEED_LISTINGS,
  SEED_MICRO_MARKETS,
  SEED_USERS,
} from "../../../supabase/seed-data";
import { rupeesToPaise } from "@/shared/utils/money";
import type {
  AppSettings,
  CommissionSettings,
  DealStage,
  FurnishingStatus,
  InvoiceStatus,
  KycStatus,
  ListingStatus,
  MicroMarket,
  OwnershipType,
  PartyType,
  PossessionStatus,
  PropertyType,
  SellerSubtype,
  UserRole,
  VisitStatus,
} from "@/shared/types";

export interface DemoSellerRecord {
  userId: string;
  phone: string;
  name: string;
  email: string;
  city: string;
  subtype: SellerSubtype;
  companyName: string | null;
  reraProjectNo: string | null;
  reraAgentNo: string | null;
  kycDocType: string | null;
  kycDocPath: string | null;
  kycStatus: KycStatus;
  kycNotes: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  updatedAt: string;
}

export interface DemoListingDoc {
  id: string;
  docType: string;
  privatePath: string;
  fileName: string;
  createdAt: string;
}

export interface DemoVerificationCheck {
  item: string;
  passed: boolean;
  checkedBy: string;
  checkedAt: string;
  comment: string;
}

export interface DemoListingRecord {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerType: SellerSubtype;
  propertyType: PropertyType;
  title: string;
  bhk: number | null;
  carpetAreaSqft: number | null;
  superAreaSqft: number | null;
  pricePaise: number;
  floor: number | null;
  totalFloors: number | null;
  ageYears: number | null;
  furnishing: FurnishingStatus | null;
  facing: string | null;
  parking: string | null;
  societyName: string;
  microMarketSlug: string;
  microMarketName: string;
  address: string;
  flatNumber: string | null;
  lat: number | null;
  lng: number | null;
  ownershipType: OwnershipType;
  possessionStatus: PossessionStatus;
  reraNo: string | null;
  reraCheckedAt: string | null;
  reraCheckedBy: string | null;
  descriptionEn: string;
  descriptionGu: string;
  descriptionHi: string;
  photos: string[];
  privateDocs: DemoListingDoc[];
  status: ListingStatus;
  reviewComment: string | null;
  verified: boolean;
  verifiedAt: string | null;
  expiresAt: string | null;
  isDemo: boolean;
  plotFields: Record<string, unknown> | null;
  checks: DemoVerificationCheck[];
  sellerTermsVersion: string | null;
  sellerTermsAcceptedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DemoAgreementTemplate {
  id: string;
  type: "BUYER" | "SELLER";
  version: string;
  body_en: string;
  body_gu: string;
  body_hi: string;
  isActive: boolean;
  activeFrom: string;
}

export interface DemoAuditLog {
  id: string;
  actorId: string;
  actorRole: UserRole | "SYSTEM";
  action: string;
  entity: string;
  entityId: string;
  before: unknown;
  after: unknown;
  createdAt: string;
}

export interface DemoShortlistItem {
  userId: string;
  listingId: string;
  createdAt: string;
}

export interface DemoSavedSearch {
  id: string;
  userId: string;
  name: string;
  filters: Record<string, unknown>;
  alertEmail: string;
  active: boolean;
  lastAlertedAt: string | null;
  createdAt: string;
}

export interface DemoAgentRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
}

export interface DemoLeadRecord {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerEmail: string;
  listingId: string;
  listingTitle: string;
  microMarketSlug: string;
  assignedAgentId: string;
  assignedAgentName: string;
  source: string;
  status: string;
  createdAt: string;
}

export interface DemoVisitRecord {
  id: string;
  leadId: string;
  listingId: string;
  listingTitle: string;
  buyerName: string;
  buyerPhone: string;
  sellerName: string;
  sellerPhone: string;
  agentId: string;
  agentName: string;
  slotStart: string;
  status: VisitStatus;
  outcome: string | null;
  interestLevel: number | null;
  notes: string | null;
  createdAt: string;
}

export interface DemoDealEvent {
  id: string;
  dealId: string;
  fromStage: DealStage | null;
  toStage: DealStage;
  note: string;
  proofPath: string | null;
  createdBy: string;
  createdAt: string;
}

export interface DemoDealRecord {
  id: string;
  leadId: string;
  listingId: string;
  listingTitle: string;
  microMarketSlug: string;
  buyerName: string;
  sellerName: string;
  agentId: string;
  agentName: string;
  stage: DealStage;
  agreedPricePaise: number | null;
  agreedPriceApprovedBy: string | null;
  agreedPriceApprovedAt: string | null;
  lostReason: string | null;
  createdAt: string;
  closedAt: string | null;
  updatedAt: string;
}

export interface DemoAgreementRecord {
  id: string;
  partyUserId: string;
  partyType: PartyType;
  templateVersion: string;
  acceptedAt: string;
  ip: string;
  userAgent: string;
  otpVerified: boolean;
  listingId: string | null;
  leadId: string | null;
}

export interface DemoCallLogRecord {
  id: string;
  leadId: string;
  agentId: string;
  direction: "INBOUND" | "OUTBOUND";
  summary: string;
  createdAt: string;
}

export interface DemoInvoiceRecord {
  id: string;
  dealId: string;
  listingTitle: string;
  partyType: PartyType;
  partyName: string;
  agreedPricePaise: number;
  ratePct: number;
  baseAmountPaise: number;
  gstPct: number;
  gstAmountPaise: number;
  totalPaise: number;
  sacCode: string;
  placeOfSupply: string;
  number: string;
  status: InvoiceStatus;
  paidAt: string | null;
  paymentMode: string | null;
  paymentRef: string | null;
  createdAt: string;
}

export interface DemoStoreState {
  sellers: DemoSellerRecord[];
  agents: DemoAgentRecord[];
  nextAgentIndex: number;
  microMarkets: MicroMarket[];
  listings: DemoListingRecord[];
  agreementTemplates: DemoAgreementTemplate[];
  agreements: DemoAgreementRecord[];
  commissionSettings: CommissionSettings;
  commissionHistory: Array<{ changedAt: string; changedBy: string; snapshot: CommissionSettings }>;
  appSettings: AppSettings;
  auditLogs: DemoAuditLog[];
  shortlists: DemoShortlistItem[];
  savedSearches: DemoSavedSearch[];
  leads: DemoLeadRecord[];
  visits: DemoVisitRecord[];
  deals: DemoDealRecord[];
  dealEvents: DemoDealEvent[];
  callLogs: DemoCallLogRecord[];
  invoices: DemoInvoiceRecord[];
}

function createInitialState(): DemoStoreState {
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();

  const microMarkets: MicroMarket[] = SEED_MICRO_MARKETS.map((m, idx) => ({
    id: `mm-${idx + 1}`,
    name: m.name,
    slug: m.slug,
    description_en: m.description_en,
    description_gu: m.description_gu,
    description_hi: m.description_hi,
    avg_price_per_sqft_paise: m.avgPricePerSqftPaise,
    stats_updated_at: now,
    is_active: true,
  }));

  const sellers: DemoSellerRecord[] = SEED_USERS.filter((u) => u.role === "SELLER").map((u, idx) => ({
    userId: u.key,
    phone: u.phone,
    name: u.name,
    email: u.email,
    city: "Surat",
    subtype: u.sellerSubtype ?? "OWNER",
    companyName: u.companyName ?? null,
    reraProjectNo: u.sellerSubtype === "BUILDER" ? "PR/GJ/SURAT/DEMO/2026/0001" : null,
    reraAgentNo: u.reraAgentNo ?? null,
    kycDocType: "PAN",
    kycDocPath: `private://kyc-docs/${u.key}/demo-pan-placeholder.pdf`,
    kycStatus: idx === 2 ? "PENDING_KYC" : "APPROVED",
    kycNotes: idx === 2 ? "Awaiting admin KYC check." : "DEMO pre-approved KYC.",
    reviewedBy: idx === 2 ? null : "admin",
    reviewedAt: idx === 2 ? null : now,
    updatedAt: now,
  }));

  const checklistItems = [
    "owner_id_matches",
    "ownership_doc_uploaded",
    "rera_checked",
    "photos_and_pin_plausible",
    "price_sanity_checked",
    "duplicate_check_passed",
  ];

  const listings: DemoListingRecord[] = SEED_LISTINGS.map((item, i) => {
    const mm = SEED_MICRO_MARKETS.find((m) => m.slug === item.microMarketSlug)!;
    const seller = sellers.find((s) => s.userId === item.sellerKey)!;
    const createdAt = new Date(Date.now() - (20 - i) * 86400_000).toISOString();

    return {
      id: `lst-${i + 1}`,
      sellerId: seller.userId,
      sellerName: seller.name,
      sellerType: seller.subtype,
      propertyType: item.propertyType,
      title: item.title,
      bhk: item.bhk,
      carpetAreaSqft: item.carpetAreaSqft,
      superAreaSqft: item.superAreaSqft,
      pricePaise: item.pricePaise,
      floor: item.floor,
      totalFloors: item.totalFloors,
      ageYears: item.ageYears,
      furnishing: item.furnishing,
      facing: item.facing,
      parking: item.parking,
      societyName: item.societyName,
      microMarketSlug: item.microMarketSlug,
      microMarketName: mm.name,
      address: `DEMO Address, ${item.societyName}, ${mm.name}, Surat`,
      flatNumber: `DEMO-${101 + i}`,
      lat: mm.lat,
      lng: mm.lng,
      ownershipType: item.ownershipType,
      possessionStatus: item.possessionStatus,
      reraNo: item.reraNo ?? null,
      reraCheckedAt: item.verified && item.reraNo ? now : null,
      reraCheckedBy: item.verified && item.reraNo ? "admin" : null,
      descriptionEn: `DEMO residential sale listing in ${mm.name}, Surat. Sample data only — not real inventory.`,
      descriptionGu: `DEMO રહેણાંક મિલકત વેચાણ લિસ્ટિંગ (${mm.name}, સુરત). માત્ર નમૂના ડેટા.`,
      descriptionHi: `DEMO आवासीय बिक्री लिस्टिंग (${mm.name}, सूरत)। केवल नमूना डेटा।`,
      photos: [
        "/images/demo-placeholder-1.svg",
        "/images/demo-placeholder-2.svg",
        "/images/demo-placeholder-3.svg",
        "/images/demo-placeholder-1.svg",
        "/images/demo-placeholder-2.svg",
      ],
      privateDocs: [
        {
          id: `doc-${i + 1}`,
          docType: "OWNERSHIP_DEED",
          privatePath: `private://listing-docs/${seller.userId}/lst-${i + 1}/deed.pdf`,
          fileName: "demo-sale-deed-placeholder.pdf",
          createdAt,
        },
      ],
      status: item.verified ? "PUBLISHED" : "PENDING_VERIFICATION",
      reviewComment: null,
      verified: item.verified,
      verifiedAt: item.verified ? now : null,
      expiresAt: item.verified ? expiresAt : null,
      isDemo: true,
      plotFields: null,
      checks: item.verified
        ? checklistItems.map((c) => ({
            item: c,
            passed: true,
            checkedBy: "admin",
            checkedAt: now,
            comment: "DEMO verified checklist item.",
          }))
        : [],
      sellerTermsVersion: "v1.0-placeholder",
      sellerTermsAcceptedAt: createdAt,
      createdAt,
      updatedAt: now,
    };
  });

  const agreementTemplates: DemoAgreementTemplate[] = SEED_AGREEMENT_TEMPLATES.map((t, idx) => ({
    id: `tpl-${idx + 1}`,
    type: t.type,
    version: t.version,
    body_en: t.body_en,
    body_gu: t.body_gu,
    body_hi: t.body_hi,
    isActive: true,
    activeFrom: now,
  }));

  const agents: DemoAgentRecord[] = SEED_USERS.filter((u) => u.role === "AGENT").map((u) => ({
    id: u.key,
    name: u.name,
    phone: u.phone,
    email: u.email,
  }));

  const firstListing = listings[0];
  const firstSeller = sellers.find((s) => s.userId === firstListing.sellerId)!;
  const seedLead: DemoLeadRecord = {
    id: "lead-demo-1",
    buyerId: "buyer_1",
    buyerName: "DEMO Buyer One",
    buyerPhone: "+919000000008",
    buyerEmail: "buyer1.demo@propertyq.example.com",
    listingId: firstListing.id,
    listingTitle: firstListing.title,
    microMarketSlug: firstListing.microMarketSlug,
    assignedAgentId: agents[0].id,
    assignedAgentName: agents[0].name,
    source: "WEBSITE",
    status: "VISIT_SCHEDULED",
    createdAt: now,
  };

  const seedVisit: DemoVisitRecord = {
    id: "visit-demo-1",
    leadId: seedLead.id,
    listingId: firstListing.id,
    listingTitle: firstListing.title,
    buyerName: seedLead.buyerName,
    buyerPhone: seedLead.buyerPhone,
    sellerName: firstSeller.name,
    sellerPhone: firstSeller.phone,
    agentId: agents[0].id,
    agentName: agents[0].name,
    slotStart: new Date(Date.now() + 2 * 3600_000).toISOString(),
    status: "CONFIRMED",
    outcome: null,
    interestLevel: 4,
    notes: "DEMO scheduled visit — buyer requested East-facing check.",
    createdAt: now,
  };

  const seedDeal: DemoDealRecord = {
    id: "deal-demo-1",
    leadId: seedLead.id,
    listingId: firstListing.id,
    listingTitle: firstListing.title,
    microMarketSlug: firstListing.microMarketSlug,
    buyerName: seedLead.buyerName,
    sellerName: firstSeller.name,
    agentId: agents[0].id,
    agentName: agents[0].name,
    stage: "NEGOTIATION",
    agreedPricePaise: firstListing.pricePaise,
    agreedPriceApprovedBy: null,
    agreedPriceApprovedAt: null,
    lostReason: null,
    createdAt: now,
    closedAt: null,
    updatedAt: now,
  };

  return {
    sellers,
    agents,
    nextAgentIndex: 1,
    microMarkets,
    listings,
    agreementTemplates,
    agreements: [],
    commissionSettings: {
      id: "default",
      seller_pct: null, // intentionally empty until Admin configures
      buyer_pct: null,  // intentionally empty until Admin configures
      gst_pct: 18,
      gstin: null,      // intentionally empty until Admin configures
      sac_code: "9972",
      company_name: "PropertyQ",
      company_address: "Surat, Gujarat (configure before launch)",
      company_state: "Gujarat",
      updated_by: null,
      updated_at: now,
    },
    commissionHistory: [],
    appSettings: {
      id: "default",
      stamp_duty_pct: 4.9,
      registration_fee_pct: 1.0,
      listing_expiry_days: 90,
      min_listing_photos: 5,
      visit_slots: ["10:00", "11:30", "13:00", "15:00", "16:30", "18:00"],
      verification_checklist_items: checklistItems,
      enable_plots: false,
      monthly_marketing_cost_paise: rupeesToPaise(25000),
      updated_by: null,
      updated_at: now,
    },
    auditLogs: [
      {
        id: "audit-seed-1",
        actorId: "system",
        actorRole: "SYSTEM",
        action: "SEED_INITIALIZED",
        entity: "system",
        entityId: "demo-store",
        before: null,
        after: { listingsCount: listings.length, microMarketsCount: microMarkets.length },
        createdAt: now,
      },
    ],
    shortlists: [],
    savedSearches: [],
    leads: [seedLead],
    visits: [seedVisit],
    deals: [seedDeal],
    dealEvents: [
      {
        id: "de-seed-1",
        dealId: seedDeal.id,
        fromStage: null,
        toStage: "INTERESTED",
        note: "DEMO initial buyer enquiry created.",
        proofPath: null,
        createdBy: agents[0].id,
        createdAt: now,
      },
    ],
    callLogs: [
      {
        id: "cl-seed-1",
        leadId: seedLead.id,
        agentId: agents[0].id,
        direction: "OUTBOUND",
        summary: "DEMO initial confirmation call with buyer.",
        createdAt: now,
      },
    ],
    invoices: [],
  };
}

export function assignNextAgentRoundRobin(): DemoAgentRecord {
  const store = getDemoStore();
  const agent = store.agents[store.nextAgentIndex % store.agents.length];
  store.nextAgentIndex = (store.nextAgentIndex + 1) % store.agents.length;
  return agent;
}

const g = globalThis as typeof globalThis & { __pqDemoStore?: DemoStoreState };

export function getDemoStore(): DemoStoreState {
  if (!g.__pqDemoStore) {
    g.__pqDemoStore = createInitialState();
  }
  return g.__pqDemoStore;
}

export function appendAuditLog(entry: Omit<DemoAuditLog, "id" | "createdAt">): DemoAuditLog {
  const store = getDemoStore();
  const log: DemoAuditLog = {
    ...entry,
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: new Date().toISOString(),
  };
  store.auditLogs.unshift(log);
  return log;
}
