import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDemoStore } from "@/shared/store/demo-store";
import { toPublicListing } from "@/modules/search/projector";
import { ListingCard } from "@/modules/search/components/listing-card";
import { Badge } from "@/shared/components/ui/badge";
import { formatInrFromPaise } from "@/shared/utils/money";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const store = getDemoStore();
  const mm = store.microMarkets.find((m) => m.slug === slug);
  if (!mm) return { title: "Micro-Market Not Found | PropertyQ" };

  return {
    title: `Properties for Sale in ${mm.name}, Surat | PropertyQ`,
    description: `${mm.description_en} Explore checklist-verified flats, houses, and villas for sale in ${mm.name}, Surat.`,
  };
}

export default async function MicroMarketDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = getDemoStore();
  const mm = store.microMarkets.find((m) => m.slug === slug);
  if (!mm) notFound();

  const listings = store.listings
    .filter((l) => l.microMarketSlug === slug && l.status === "PUBLISHED")
    .map(toPublicListing);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/micro-markets"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink mb-4"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        All Surat micro-markets
      </Link>

      <div className="rounded-xl border border-line bg-surface p-6">
        <Badge tone="demo" className="mb-2">
          DEMO SAMPLE STATS
        </Badge>
        <h1 className="text-3xl font-bold text-ink">{mm.name}, Surat</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-secondary">{mm.description_en}</p>
        <p className="mt-3 text-sm font-semibold text-primary">
          Admin-entered sample avg: {formatInrFromPaise(mm.avg_price_per_sqft_paise)} / sq ft
          <span className="ml-2 text-xs font-normal text-ink-muted">
            (for demo context only, not live statistics)
          </span>
        </p>
      </div>

      <h2 className="mt-8 mb-4 text-xl font-bold text-ink">
        Published Sale Listings in {mm.name} ({listings.length})
      </h2>
      {listings.length === 0 ? (
        <p className="text-sm text-ink-muted">No published listings in this micro-market yet.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
      )}
    </div>
  );
}
