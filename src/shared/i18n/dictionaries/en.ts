import type { TranslationDictionary } from "../types";

export const en: TranslationDictionary = {
  meta: {
    reviewStatus: "APPROVED_SOURCE",
  },
  brand: {
    name: "PropertyQ",
    tagline: "Broker-led verified residential sales in Surat",
    city: "Surat, Gujarat",
    saleOnlyBadge: "Sale Only",
  },
  nav: {
    home: "Home",
    search: "Search",
    microMarkets: "Micro-markets",
    calculators: "Calculators",
    howItWorks: "How it works",
    login: "Sign in",
    dashboard: "Dashboard",
    logout: "Sign out",
    language: "Language",
  },
  home: {
    eyebrow: "Surat Residential Resale & New Sales",
    title: "Buy and sell verified homes in Surat with full-service broker support.",
    subtitle:
      "Every listing is reviewed against our checklist before publishing. Buyer and seller contact details stay private — our agents accompany every site visit from shortlist to registration.",
    ctaSearch: "Browse Surat homes",
    ctaSell: "List your property",
    trustTitle: "Why families trust PropertyQ",
    trust1Title: "Checklist-verified listings",
    trust1Body:
      "We record exactly what was checked and when — including manual RERA portal lookup dates where applicable. No vague badges.",
    trust2Title: "Privacy-first contact",
    trust2Body:
      "Seller and buyer phone numbers are never exposed on listings or dashboards. Every visit and negotiation is coordinated by our team.",
    trust3Title: "End-to-end closing help",
    trust3Body:
      "From site visits and price negotiation to documentation, stamp duty guidance, and registered sale deed tracking.",
    phase0Title: "Phase 0 Foundation Ready",
    phase0Body:
      "Design system, i18n (English, Gujarati, Hindi), database schema, Row Level Security policies, phone OTP auth interface, and demo seed scripts are installed.",
    demoBanner: "DEMO DATA: Sample listings and figures shown in this MVP are for demonstration only, not live inventory.",
  },
  auth: {
    loginTitle: "Sign in with Phone OTP",
    loginSubtitle: "Quick, passwordless access for buyers, sellers, and PropertyQ staff.",
    phoneLabel: "Mobile number (India)",
    phonePlaceholder: "9876543210",
    sendOtp: "Send OTP",
    otpLabel: "6-digit OTP",
    otpPlaceholder: "123456",
    verifyOtp: "Verify & continue",
    mockOtpHint: "Development mock SMS is active. Check the server console or use the generated code returned in dev mode.",
    privacyNotice: "By continuing, you acknowledge our DPDP Act privacy notice.",
    privacyLink: "Read privacy notice",
    consentAccount: "I consent to processing my phone number and profile details for my PropertyQ account (required).",
    consentMarketing: "I agree to receive property updates and offers from PropertyQ (optional).",
    consentAlerts: "I agree to receive email alerts for my saved searches (optional).",
    roleBuyer: "Buyer",
    roleSeller: "Seller",
    subtypeLabel: "Seller type",
    nameLabel: "Full name",
    emailLabel: "Email address (optional)",
    completeProfile: "Complete setup",
    logoutSuccess: "Signed out",
  },
  common: {
    verified: "Verified",
    verifiedDisclaimer: "Verified indicates checklist review only, not a legal title guarantee.",
    demoTag: "DEMO",
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    back: "Back",
    role: "Role",
  },
  footer: {
    terms: "Terms",
    privacy: "Privacy Notice",
    brokerageTerms: "Brokerage Terms",
    contact: "Contact",
    disclaimer:
      "PLACEHOLDER: Legal copy, RERA agent registration details, and brokerage terms must be replaced with lawyer-approved text before launch.",
  },
};
