"use client";

import Link from "next/link";
import { useI18n } from "@/shared/i18n/provider";

export function SiteFooter() {
  const { dict } = useI18n();

  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-ink">{dict.brand.name}</p>
            <p className="text-xs text-ink-muted">{dict.brand.tagline}</p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-ink-secondary">
            <Link href="/legal/terms" className="hover:text-ink">
              {dict.footer.terms}
            </Link>
            <Link href="/legal/privacy" className="hover:text-ink">
              {dict.footer.privacy}
            </Link>
            <Link href="/legal/brokerage-terms" className="hover:text-ink">
              {dict.footer.brokerageTerms}
            </Link>
          </div>
        </div>
        <p className="mt-6 rounded-lg border border-warn/25 bg-warn-soft px-3 py-2 text-xs text-warn">
          {dict.footer.disclaimer}
        </p>
      </div>
    </footer>
  );
}
