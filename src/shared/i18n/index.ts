import type { Locale } from "@/shared/types";
import type { TranslationDictionary } from "./types";
import { en } from "./dictionaries/en";
import { gu } from "./dictionaries/gu";
import { hi } from "./dictionaries/hi";

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  en,
  gu,
  hi,
};

export function getDictionary(locale: Locale): TranslationDictionary {
  return DICTIONARIES[locale] ?? en;
}

export * from "./types";
