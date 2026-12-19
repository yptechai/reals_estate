"use client";

import { Globe } from "lucide-react";
import { useI18n } from "@/shared/i18n/provider";
import { LOCALE_LABELS, SUPPORTED_LOCALES } from "@/shared/i18n";
import type { Locale } from "@/shared/types";

export function LanguageSwitcher() {
  const { locale, setLocale, dict } = useI18n();

  return (
    <label className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-ink-secondary tap-target">
      <Globe className="h-4 w-4 text-ink-muted shrink-0" aria-hidden="true" />
      <span className="sr-only">{dict.nav.language}</span>
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        aria-label={dict.nav.language}
        className="bg-transparent text-sm font-medium text-ink focus:outline-none cursor-pointer"
      >
        {SUPPORTED_LOCALES.map((loc) => (
          <option key={loc} value={loc}>
            {LOCALE_LABELS[loc]}
          </option>
        ))}
      </select>
    </label>
  );
}
