"use client";

import Link from "next/link";
import { Building2 } from "lucide-react";
import { useI18n } from "@/shared/i18n/provider";
import { LanguageSwitcher } from "./language-switcher";
import { Badge } from "./ui/badge";

export function SiteHeader() {
  const { dict } = useI18n();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 min-h-[44px]">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-white">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight text-ink">
              {dict.brand.name}
            </span>
            <span className="text-[11px] font-medium text-ink-muted">
              {dict.brand.city}
            </span>
          </div>
          <Badge tone="primary" className="hidden sm:inline-flex">
            {dict.brand.saleOnlyBadge}
          </Badge>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 text-sm font-medium text-ink-secondary"
        >
          <Link href="/" className="hover:text-ink transition-colors">
            {dict.nav.home}
          </Link>
          <Link href="/search" className="hover:text-ink transition-colors">
            {dict.nav.search}
          </Link>
          <Link href="/calculators" className="hover:text-ink transition-colors">
            {dict.nav.calculators}
          </Link>
          <Link href="/dashboard" className="hover:text-ink transition-colors">
            {dict.nav.dashboard}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover transition-colors min-h-[44px]"
          >
            {dict.nav.login}
          </Link>
        </div>
      </div>
    </header>
  );
}
