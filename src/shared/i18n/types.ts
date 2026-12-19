import type { Locale } from "@/shared/types";

export interface TranslationDictionary {
  meta: {
    reviewStatus: string;
  };
  brand: {
    name: string;
    tagline: string;
    city: string;
    saleOnlyBadge: string;
  };
  nav: {
    home: string;
    search: string;
    microMarkets: string;
    calculators: string;
    howItWorks: string;
    login: string;
    dashboard: string;
    logout: string;
    language: string;
  };
  home: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaSearch: string;
    ctaSell: string;
    trustTitle: string;
    trust1Title: string;
    trust1Body: string;
    trust2Title: string;
    trust2Body: string;
    trust3Title: string;
    trust3Body: string;
    phase0Title: string;
    phase0Body: string;
    demoBanner: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    phoneLabel: string;
    phonePlaceholder: string;
    sendOtp: string;
    otpLabel: string;
    otpPlaceholder: string;
    verifyOtp: string;
    mockOtpHint: string;
    privacyNotice: string;
    privacyLink: string;
    consentAccount: string;
    consentMarketing: string;
    consentAlerts: string;
    roleBuyer: string;
    roleSeller: string;
    subtypeLabel: string;
    nameLabel: string;
    emailLabel: string;
    completeProfile: string;
    logoutSuccess: string;
  };
  common: {
    verified: string;
    verifiedDisclaimer: string;
    demoTag: string;
    loading: string;
    save: string;
    cancel: string;
    back: string;
    role: string;
  };
  footer: {
    terms: string;
    privacy: string;
    brokerageTerms: string;
    contact: string;
    disclaimer: string;
  };
}

export const SUPPORTED_LOCALES: Locale[] = ["en", "gu", "hi"];

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  gu: "ગુજરાતી",
  hi: "हिन्दी",
};

export const LOCALE_COOKIE_NAME = "pq_locale";

export function isValidLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "gu" || value === "hi";
}
