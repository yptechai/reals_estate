import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck, Lock, Calendar, ArrowLeft, CheckCircle2 } from "lucide-react";
import { getDemoStore } from "@/shared/store/demo-store";
import { toPublicListing } from "@/modules/search/projector";
import { Badge } from "@/shared/components/ui/badge";
import { Card } from "@/shared/components/ui/card";
import { formatInrFromPaise, paiseToRupees } from "@/shared/utils/money";
import { formatIstDate } from "@/shared/utils/date";
import { CHECKLIST_LABELS } from "@/modules/verification/checklist";
import { CalculatorsWidget } from "@/modules/search/components/calculators-widget";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const store = getDemoStore();
  const raw = store.listings.find((l) => l.id === id);
  if (!raw) return { title: "Listing Not Found | PropertyQ" };

  return {
    title: `${raw.title} | PropertyQ Surat`,
    description: `${raw.bhk ?? ""} BHK ${raw.propertyType} for sale in ${raw.microMarketName}, Surat. ${raw.reraNo ? `RERA: ${raw.reraNo}. ` : ""}Checklist-reviewed listing with private contact protection.`,
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const store = getDemoStore();
  const raw = store.listings.find(
    (l) => l.id === id && (l.status === "PUBLISHED" || l.status === "UNDER_OFFER")
  );
  if (!raw) notFound();

  // Strictly project through privacy-safe projector (NEVER exposes seller phone/email/flat number)
  const listing = toPublicListing(raw);
  const mm = store.microMarkets.find((m) => m.slug === listing.microMarketSlug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: listing.title,
    description: listing.descriptionEn,
    offers: {
      "@type": "Offer",
      price: paiseToRupees(listing.pricePaise),
      priceCurrency: "INR",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: listing.microMarketName,
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/search"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink mb-4"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Surat search
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <img
              src={listing.photos[0] ?? "/images/demo-placeholder-1.svg"}
              alt={listing.title}
              className="aspect-[16/10] w-full rounded-xl object-cover sm:col-span-2 bg-muted"
            />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
              <img
                src={listing.photos[1] ?? "/images/demo-placeholder-2.svg"}
                alt={`${listing.title} view 2`}
                loading="lazy"
                className="aspect-[16/10] w-full rounded-xl object-cover bg-muted"
              />
              <img
                src={listing.photos[2] ?? "/images/demo-placeholder-3.svg"}
                alt={`${listing.title} view 3`}
                loading="lazy"
                className="aspect-[16/10] w-full rounded-xl object-cover bg-muted"
              />
            </div>
          </div>

          <Card className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {listing.verified && (
                <Badge tone="verified">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified ({listing.verifiedAt ? formatIstDate(listing.verifiedAt) : "Reviewed"})
                </Badge>
              )}
              {listing.isDemo && <Badge tone="demo">DEMO</Badge>}
              <Badge tone="neutral">{listing.sellerType}</Badge>
              <Badge tone="primary">
                {listing.possessionStatus === "READY" ? "Ready to Move" : "Under Construction"}
              </Badge>
            </div>

            <h1 className="text-2xl font-bold text-ink">{listing.title}</h1>
            <p className="text-sm text-ink-secondary">
              {listing.societyName} ·{" "}
              <Link href={`/micro-markets/${listing.microMarketSlug}`} className="text-accent underline">
                {listing.microMarketName}, Surat
              </Link>
            </p>

            <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-4 text-sm sm:grid-cols-4">
              <div>
                <p className="text-xs text-ink-muted">BHK</p>
                <p className="font-semibold text-ink">{listing.bhk ?? "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Carpet Area</p>
                <p className="font-semibold text-ink">{listing.carpetAreaSqft ?? "N/A"} sq ft</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Ownership</p>
                <p className="font-semibold text-ink">{listing.ownershipType.replace(/_/g, " ")}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">RERA No.</p>
                <p className="font-mono text-xs font-semibold text-ink">
                  {listing.reraNo ?? "Not specified"}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-base font-bold text-ink">About this property</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                {listing.descriptionEn}
              </p>
            </div>
          </Card>

          {listing.verified && listing.checks.length > 0 && (
            <Card className="space-y-3">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
                What &ldquo;Verified&rdquo; means for this listing
              </h2>
              <ul className="grid gap-2 text-sm text-ink-secondary sm:grid-cols-2">
                {listing.checks.map((c) => (
                  <li key={c.item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                    <span>{CHECKLIST_LABELS[c.item] ?? c.item}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-ink-muted">
                Verified indicates checklist review only on{" "}
                {listing.verifiedAt ? formatIstDate(listing.verifiedAt) : "review date"} — it does not imply a legal title guarantee.
              </p>
            </Card>
          )}
        </div>

        <aside className="space-y-4">
          <Card className="space-y-4 sticky top-20">
            <div>
              <p className="text-3xl font-bold text-ink">
                {formatInrFromPaise(listing.pricePaise, { compact: true })}
              </p>
              {listing.pricePerSqftPaise && (
                <p className="text-sm text-ink-secondary">
                  {formatInrFromPaise(listing.pricePerSqftPaise)} / sq ft
                </p>
              )}
              {mm && (
                <p className="mt-1 text-xs text-ink-muted">
                  {mm.name} sample avg: {formatInrFromPaise(mm.avg_price_per_sqft_paise)} / sq ft (admin-entered demo stat)
                </p>
              )}
            </div>

            <div className="rounded-lg border border-line bg-muted/40 p-3 text-xs text-ink-secondary flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 text-primary shrink-0" aria-hidden="true" />
              <span>
                Seller phone, email, and exact flat number are kept private. Our agent coordinates every site visit.
              </span>
            </div>

            <Link
              href={`/visits/book?listingId=${listing.id}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-white hover:opacity-95 min-h-[48px]"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              Book a free site visit
            </Link>

            <p className="text-[11px] text-ink-muted">
              Approx location: {listing.approxLat ?? "N/A"}, {listing.approxLng ?? "N/A"} (~1 km radius).
            </p>
          </Card>
        </aside>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-bold text-ink">Estimate Stamp Duty &amp; EMI</h2>
        <CalculatorsWidget
          defaultPriceRupees={Math.round(paiseToRupees(listing.pricePaise))}
          stampDutyPct={store.appSettings.stamp_duty_pct}
          registrationFeePct={store.appSettings.registration_fee_pct}
        />
      </section>
    </div>
  );
}
