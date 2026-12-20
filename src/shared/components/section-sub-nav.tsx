"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/shared/utils/cn";

interface SubNavItem {
  href: string;
  label: string;
  exact?: boolean;
}

const SELLER_TABS: SubNavItem[] = [
  { href: "/seller", label: "My Listings", exact: true },
  { href: "/seller/listings/new", label: "+ New Listing" },
  { href: "/seller/onboarding", label: "KYC & Profile" },
];

const ADMIN_TABS: SubNavItem[] = [
  { href: "/admin/verification", label: "Verification" },
  { href: "/admin/invoices", label: "Invoices" },
  { href: "/admin/kpis", label: "KPIs" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/templates", label: "Templates" },
  { href: "/admin/audit-log", label: "Audit Log" },
];

const AGENT_TABS: SubNavItem[] = [
  { href: "/agent", label: "Visits, Leads & Pipeline", exact: true },
  { href: "/admin/invoices", label: "Invoices" },
  { href: "/search", label: "Browse Homes" },
];

export function SectionSubNav() {
  const pathname = usePathname();

  let title = "";
  let tabs: SubNavItem[] = [];

  if (pathname.startsWith("/seller")) {
    title = "Seller";
    tabs = SELLER_TABS;
  } else if (pathname.startsWith("/admin")) {
    title = "Admin";
    tabs = ADMIN_TABS;
  } else if (pathname.startsWith("/agent")) {
    title = "Agent CRM";
    tabs = AGENT_TABS;
  } else {
    return null;
  }

  return (
    <div className="border-b border-line bg-muted/60">
      <div className="mx-auto flex max-w-6xl items-center gap-3 overflow-x-auto px-4 py-2 sm:px-6">
        <Link
          href="/dashboard"
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-ink-secondary hover:bg-surface hover:text-ink min-h-[36px]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All Tools
        </Link>

        <span className="h-4 w-px shrink-0 bg-line-strong" aria-hidden="true" />

        <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-ink-muted">
          {title}
        </span>

        <nav aria-label={`${title} navigation`} className="flex items-center gap-1.5">
          {tabs.map((tab) => {
            const active = tab.exact
              ? pathname === tab.href
              : pathname.startsWith(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors min-h-[36px] inline-flex items-center",
                  active
                    ? "bg-primary text-white"
                    : "bg-surface text-ink-secondary border border-line hover:border-line-strong hover:text-ink"
                )}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
