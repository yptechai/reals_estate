"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, MapPin, Calculator, LayoutGrid } from "lucide-react";
import { useI18n } from "@/shared/i18n/provider";
import { cn } from "@/shared/utils/cn";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { dict } = useI18n();

  const items = [
    { href: "/", label: dict.nav.home, icon: Home, active: pathname === "/" },
    {
      href: "/search",
      label: dict.nav.search,
      icon: Search,
      active: pathname.startsWith("/search") || pathname.startsWith("/listings"),
    },
    {
      href: "/micro-markets",
      label: "Areas",
      icon: MapPin,
      active: pathname.startsWith("/micro-markets"),
    },
    {
      href: "/calculators",
      label: "Tools",
      icon: Calculator,
      active: pathname.startsWith("/calculators"),
    },
    {
      href: "/dashboard",
      label: "Menu",
      icon: LayoutGrid,
      active:
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/seller") ||
        pathname.startsWith("/agent") ||
        pathname.startsWith("/admin"),
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium min-h-[56px]",
                item.active ? "text-primary font-semibold" : "text-ink-muted"
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
