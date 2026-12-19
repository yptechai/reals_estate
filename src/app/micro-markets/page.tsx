import type { Metadata } from "next";
import Link from "next/link";
import { getDemoStore } from "@/shared/store/demo-store";
import { Card } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { formatInrFromPaise } from "@/shared/utils/money";

export const metadata: Metadata = {
  title: "Surat Micro-Markets | PropertyQ",
  description:
    "Explore verified residential property SALE micro-markets in Surat: Vesu, VIP Road, Pal, Adajan, Piplod, City Light, Althan, Bhimrad, Palanpur, Jahangir Pura, and Dindoli.",
};

export default function MicroMarketsIndexPage() {
  const store = getDemoStore();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <Badge tone="demo">DEMO SAMPLE STATS</Badge>
      </div>
      <h1 className="text-2xl font-bold text-ink">Surat Micro-Markets</h1>
      <p className="mt-1 text-sm text-ink-secondary">
        Admin-entered sample asking averages for demo context only — not live market statistics.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {store.microMarkets.map((mm) => {
          const count = store.listings.filter(
            (l) => l.microMarketSlug === mm.slug && l.status === "PUBLISHED"
          ).length;
          return (
            <Card key={mm.slug} className="flex flex-col justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">
                  <Link href={`/micro-markets/${mm.slug}`} className="hover:text-accent">
                    {mm.name}
                  </Link>
                </h2>
                <p className="mt-1 text-xs text-ink-secondary">{mm.description_en}</p>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-3 text-sm">
                <span className="font-semibold text-primary">
                  ~{formatInrFromPaise(mm.avg_price_per_sqft_paise)} / sq ft
                </span>
                <Link
                  href={`/micro-markets/${mm.slug}`}
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  {count} listing{count === 1 ? "" : "s"} →
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
