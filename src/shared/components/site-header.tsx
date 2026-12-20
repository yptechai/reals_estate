"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Menu, X } from "lucide-react";
import { useI18n } from "@/shared/i18n/provider";
import { LanguageSwitcher } from "./language-switcher";
import { Badge } from "./ui/badge";
import { cn } from "@/shared/utils/cn";

export function SiteHeader() {
  const { dict } = useI18n();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: dict.nav.home, match: (p: string) => p === "/" },
    {
      href: "/search",
      label: dict.nav.search,
      match: (p: string) => p.startsWith("/search") || p.startsWith("/listings"),
    },
    {
      href: "/micro-markets",
      label: dict.nav.microMarkets,
      match: (p: string) => p.startsWith("/micro-markets"),
    },
    {
      href: "/calculators",
      label: dict.nav.calculators,
      match: (p: string) => p.startsWith("/calculators"),
    },
    {
      href: "/dashboard",
      label: dict.nav.dashboard,
      match: (p: string) =>
        p.startsWith("/dashboard") ||
        p.startsWith("/seller") ||
        p.startsWith("/agent") ||
        p.startsWith("/admin"),
    },
  ];

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <Link href="/" onClick={closeMenu} className="flex items-center gap-2.5 min-h-[44px] shrink-0">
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
          <Badge tone="primary" className="hidden lg:inline-flex">
            {dict.brand.saleOnlyBadge}
          </Badge>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 text-sm font-medium"
        >
          {navLinks.map((link) => {
            const active = link.match(pathname);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3 py-2 transition-colors min-h-[40px] inline-flex items-center",
                  active
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-ink-secondary hover:bg-muted hover:text-ink"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LanguageSwitcher />
          </div>
          <Link
            href="/login"
            onClick={closeMenu}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover transition-colors min-h-[44px]"
          >
            {dict.nav.login}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-muted cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Simple mobile slide-down menu */}
      {mobileOpen && (
        <div className="border-t border-line bg-surface px-4 pb-4 pt-3 md:hidden shadow-sm">
          <nav aria-label="Mobile menu" className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const active = link.match(pathname);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium min-h-[44px] flex items-center",
                    active
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-ink-secondary hover:bg-muted hover:text-ink"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/shortlist"
              onClick={closeMenu}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-muted hover:text-ink min-h-[44px] flex items-center"
            >
              Shortlist
            </Link>
          </nav>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
            <LanguageSwitcher />
            <Link
              href="/login"
              onClick={closeMenu}
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white min-h-[44px]"
            >
              {dict.nav.login}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
