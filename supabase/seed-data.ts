import type {
  FurnishingStatus,
  OwnershipType,
  PossessionStatus,
  PropertyType,
  SellerSubtype,
  UserRole,
} from "../src/shared/types";

export interface SeedUser {
  key: string;
  phone: string;
  email: string;
  name: string;
  role: UserRole;
  sellerSubtype?: SellerSubtype;
  companyName?: string;
  reraAgentNo?: string;
}

export const SEED_USERS: SeedUser[] = [
  {
    key: "super_admin",
    phone: "+919000000001",
    email: "superadmin.demo@propertyq.example.com",
    name: "DEMO Super Admin",
    role: "SUPER_ADMIN",
  },
  {
    key: "admin",
    phone: "+919000000002",
    email: "admin.demo@propertyq.example.com",
    name: "DEMO Admin",
    role: "ADMIN",
  },
  {
    key: "agent_1",
    phone: "+919000000003",
    email: "agent1.demo@propertyq.example.com",
    name: "DEMO Agent One",
    role: "AGENT",
  },
  {
    key: "agent_2",
    phone: "+919000000004",
    email: "agent2.demo@propertyq.example.com",
    name: "DEMO Agent Two",
    role: "AGENT",
  },
  {
    key: "seller_owner",
    phone: "+919000000005",
    email: "owner.demo@propertyq.example.com",
    name: "DEMO Owner Seller",
    role: "SELLER",
    sellerSubtype: "OWNER",
  },
  {
    key: "seller_builder",
    phone: "+919000000006",
    email: "builder.demo@propertyq.example.com",
    name: "DEMO Builder Seller",
    role: "SELLER",
    sellerSubtype: "BUILDER",
    companyName: "DEMO Tapi Heights Infra Pvt Ltd",
  },
  {
    key: "seller_broker",
    phone: "+919000000007",
    email: "broker.demo@propertyq.example.com",
    name: "DEMO Broker Seller",
    role: "SELLER",
    sellerSubtype: "BROKER",
    reraAgentNo: "AG/GJ/SURAT/DEMO/0001",
  },
  {
    key: "buyer_1",
    phone: "+919000000008",
    email: "buyer1.demo@propertyq.example.com",
    name: "DEMO Buyer One",
    role: "BUYER",
  },
  {
    key: "buyer_2",
    phone: "+919000000009",
    email: "buyer2.demo@propertyq.example.com",
    name: "DEMO Buyer Two",
    role: "BUYER",
  },
];

export interface SeedMicroMarket {
  name: string;
  slug: string;
  avgPricePerSqftPaise: number;
  description_en: string;
  description_gu: string;
  description_hi: string;
  lat: number;
  lng: number;
  sortOrder: number;
}

/**
 * Sample average asking prices for DEMO context only (NOT live market statistics).
 */
export const SEED_MICRO_MARKETS: SeedMicroMarket[] = [
  {
    name: "Vesu",
    slug: "vesu",
    avgPricePerSqftPaise: 520000,
    description_en: "DEMO: Residential hub in south-west Surat with gated societies and schools.",
    description_gu: "DEMO: દક્ષિણ-પશ્ચિમ સુરતનો રહેણાંક વિસ્તાર.",
    description_hi: "DEMO: दक्षिण-पश्चिम सूरत का प्रमुख आवासीय क्षेत्र।",
    lat: 21.1425,
    lng: 72.7712,
    sortOrder: 1,
  },
  {
    name: "VIP Road (Vesu)",
    slug: "vip-road-vesu",
    avgPricePerSqftPaise: 620000,
    description_en: "DEMO: High-rise residential corridor along VIP Road, Vesu.",
    description_gu: "DEMO: વીઆઈપી રોડ, વેસુ વિસ્તારમાં રહેણાંક પ્રોજેક્ટ્સ.",
    description_hi: "DEMO: वीआईपी रोड, वेसु के साथ आवासीय परियोजनाएँ।",
    lat: 21.1458,
    lng: 72.7852,
    sortOrder: 2,
  },
  {
    name: "Pal",
    slug: "pal",
    avgPricePerSqftPaise: 460000,
    description_en: "DEMO: Family-friendly neighbourhood along the Tapi riverfront side.",
    description_gu: "DEMO: પાલ વિસ્તારમાં પરિવાર માટે રહેણાંક વિકલ્પો.",
    description_hi: "DEMO: पाल क्षेत्र में परिवार के लिए आवासीय विकल्प।",
    lat: 21.1924,
    lng: 72.7749,
    sortOrder: 3,
  },
  {
    name: "Adajan",
    slug: "adajan",
    avgPricePerSqftPaise: 440000,
    description_en: "DEMO: Established west-Surat locality with apartments and bungalows.",
    description_gu: "DEMO: પશ્ચિમ સુરતનો સ્થાપિત રહેણાંક વિસ્તાર.",
    description_hi: "DEMO: पश्चिम सूरत का स्थापित आवासीय क्षेत्र।",
    lat: 21.1959,
    lng: 72.7933,
    sortOrder: 4,
  },
  {
    name: "Piplod",
    slug: "piplod",
    avgPricePerSqftPaise: 610000,
    description_en: "DEMO: Central-west residential area near commercial hubs.",
    description_gu: "DEMO: પીપલોદનો રહેણાંક અને વ્યવસાયિક વિસ્તાર.",
    description_hi: "DEMO: पीपलोद का आवासीय क्षेत्र।",
    lat: 21.1604,
    lng: 72.7703,
    sortOrder: 5,
  },
  {
    name: "City Light",
    slug: "city-light",
    avgPricePerSqftPaise: 540000,
    description_en: "DEMO: Well-connected residential enclave in central Surat.",
    description_gu: "DEMO: સુરતના મધ્યમાં આવેલ સિટી લાઇટ વિસ્તાર.",
    description_hi: "DEMO: मध्य सूरत में स्थित सिटी लाइट क्षेत्र।",
    lat: 21.1686,
    lng: 72.7924,
    sortOrder: 6,
  },
  {
    name: "Althan",
    slug: "althan",
    avgPricePerSqftPaise: 430000,
    description_en: "DEMO: Growing residential pocket connecting Vesu and Bhatar.",
    description_gu: "DEMO: વેસુ અને ભટારને જોડતો વિકસતો વિસ્તાર.",
    description_hi: "DEMO: वेसु और भटार को जोड़ने वाला बढ़ता क्षेत्र।",
    lat: 21.1489,
    lng: 72.8016,
    sortOrder: 7,
  },
  {
    name: "Bhimrad",
    slug: "bhimrad",
    avgPricePerSqftPaise: 400000,
    description_en: "DEMO: Developing south-Surat zone with spacious apartment layouts.",
    description_gu: "DEMO: દક્ષિણ સુરતનો વિકાસશીલ ભીમરાડ વિસ્તાર.",
    description_hi: "DEMO: दक्षिण सूरत का विकासशील भीमराड क्षेत्र।",
    lat: 21.1322,
    lng: 72.7995,
    sortOrder: 8,
  },
  {
    name: "Palanpur",
    slug: "palanpur",
    avgPricePerSqftPaise: 390000,
    description_en: "DEMO: Residential suburb north-west of Adajan with newer projects.",
    description_gu: "DEMO: અડાજણની નજીક આવેલ પાલનપુર વિસ્તાર.",
    description_hi: "DEMO: अडाजण के पास स्थित पालनपुर क्षेत्र।",
    lat: 21.2131,
    lng: 72.7798,
    sortOrder: 9,
  },
  {
    name: "Jahangir Pura",
    slug: "jahangir-pura",
    avgPricePerSqftPaise: 360000,
    description_en: "DEMO: Value-oriented residential belt in north-west Surat.",
    description_gu: "DEMO: ઉત્તર-પશ્ચિમ સુરતનો જહાંગીરપુરા વિસ્તાર.",
    description_hi: "DEMO: उत्तर-पश्चिम सूरत का जहांगीरपुरा क्षेत्र।",
    lat: 21.2248,
    lng: 72.7858,
    sortOrder: 10,
  },
  {
    name: "Dindoli",
    slug: "dindoli",
    avgPricePerSqftPaise: 270000,
    description_en: "DEMO: Affordable residential neighbourhood in south-east Surat.",
    description_gu: "DEMO: દક્ષિણ-પૂર્વ સુરતનો પરવડે તેવો રહેણાંક વિસ્તાર.",
    description_hi: "DEMO: दक्षिण-पूर्व सूरत का किफायती आवासीय क्षेत्र।",
    lat: 21.1508,
    lng: 72.8788,
    sortOrder: 11,
  },
];

export const SEED_AGREEMENT_TEMPLATES: Array<{
  type: "SELLER" | "BUYER";
  version: string;
  body_en: string;
  body_gu: string;
  body_hi: string;
}> = [
  {
    type: "SELLER",
    version: "v1.0-placeholder",
    body_en:
      "PLACEHOLDER: replace with lawyer-approved terms. By submitting this listing, the seller acknowledges PropertyQ acts as a full-service broker for SALE transactions only and agrees to brokerage terms at the rate configured in platform settings.",
    body_gu:
      "PLACEHOLDER: replace with lawyer-approved terms. (મશીન-ડ્રાફ્ટ ગુજરાતી — વકીલની મંજૂરી જરૂરી).",
    body_hi:
      "PLACEHOLDER: replace with lawyer-approved terms. (मशीन-ड्राफ्ट हिंदी — वकील की स्वीकृति आवश्यक).",
  },
  {
    type: "BUYER",
    version: "v1.0-placeholder",
    body_en:
      "PLACEHOLDER: replace with lawyer-approved terms. By booking a site visit, the buyer acknowledges PropertyQ coordinates the visit and acts as broker, and agrees to brokerage terms at the rate configured in platform settings.",
    body_gu:
      "PLACEHOLDER: replace with lawyer-approved terms. (મશીન-ડ્રાફ્ટ ગુજરાતી — વકીલની મંજૂરી જરૂરી).",
    body_hi:
      "PLACEHOLDER: replace with lawyer-approved terms. (मशीन-ड्राफ्ट हिंदी — वकील की स्वीकृति आवश्यक).",
  },
];

export interface SeedListing {
  title: string;
  sellerKey: "seller_owner" | "seller_builder" | "seller_broker";
  microMarketSlug: string;
  propertyType: PropertyType;
  bhk: number;
  carpetAreaSqft: number;
  superAreaSqft: number;
  pricePaise: number;
  floor: number;
  totalFloors: number;
  ageYears: number;
  furnishing: FurnishingStatus;
  facing: string;
  parking: string;
  societyName: string;
  ownershipType: OwnershipType;
  possessionStatus: PossessionStatus;
  verified: boolean;
  reraNo?: string;
}

const PROPERTY_TYPES: PropertyType[] = ["FLAT", "FLAT", "FLAT", "HOUSE", "VILLA"];
const FURNISHINGS: FurnishingStatus[] = ["UNFURNISHED", "SEMI_FURNISHED", "FURNISHED"];
const OWNERSHIPS: OwnershipType[] = ["FREEHOLD", "CO_OPERATIVE_SOCIETY", "FREEHOLD"];
const SELLER_KEYS: Array<"seller_owner" | "seller_builder" | "seller_broker"> = [
  "seller_owner",
  "seller_builder",
  "seller_broker",
];

export const SEED_LISTINGS: SeedListing[] = Array.from({ length: 20 }, (_, i) => {
  const mm = SEED_MICRO_MARKETS[i % SEED_MICRO_MARKETS.length];
  const propertyType = PROPERTY_TYPES[i % PROPERTY_TYPES.length];
  const bhk = propertyType === "VILLA" ? 4 : propertyType === "HOUSE" ? 3 : (i % 3) + 2;
  const carpetAreaSqft = bhk * 420 + (i % 4) * 90;
  const superAreaSqft = Math.round(carpetAreaSqft * 1.28);
  const pricePaise = Math.round((mm.avgPricePerSqftPaise * carpetAreaSqft) / 100000) * 100000;
  const sellerKey = SELLER_KEYS[i % SELLER_KEYS.length];
  const possessionStatus: PossessionStatus =
    sellerKey === "seller_builder" && i % 2 === 0 ? "UNDER_CONSTRUCTION" : "READY";

  return {
    title: `[DEMO] ${bhk} BHK ${propertyType === "FLAT" ? "Apartment" : propertyType === "HOUSE" ? "House" : "Villa"} in ${mm.name}`,
    sellerKey,
    microMarketSlug: mm.slug,
    propertyType,
    bhk,
    carpetAreaSqft,
    superAreaSqft,
    pricePaise,
    floor: propertyType === "FLAT" ? (i % 10) + 1 : 0,
    totalFloors: propertyType === "FLAT" ? 12 : 2,
    ageYears: possessionStatus === "UNDER_CONSTRUCTION" ? 0 : (i % 8) + 1,
    furnishing: FURNISHINGS[i % FURNISHINGS.length],
    facing: i % 2 === 0 ? "East" : "North",
    parking: "1 Covered",
    societyName: `DEMO ${mm.name} Residency ${i + 1}`,
    ownershipType: OWNERSHIPS[i % OWNERSHIPS.length],
    possessionStatus,
    verified: i < 14,
    reraNo:
      sellerKey === "seller_builder" || possessionStatus === "UNDER_CONSTRUCTION"
        ? `PR/GJ/SURAT/DEMO/2026/${String(i + 1).padStart(4, "0")}`
        : undefined,
  };
});
