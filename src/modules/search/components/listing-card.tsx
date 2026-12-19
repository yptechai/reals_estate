"use client";

import Link from "next/link";
import { ShieldCheck, Heart } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { formatInrFromPaise } from "@/shared/utils/money";
import type { PublicListingView } from "@/modules/search/projector";

export function ListingCard({
  listing,
  shortlisted = false,
  onToggleShortlist,
}: {
  listing: PublicListingView;
  shortlisted?: boolean;
  onToggleShortlist?: (id: string) => void;
}) {
  return (
    <article className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs transition-shadow hover:shadow-sm flex flex-col">
      <div className="relative aspect-[16/10] bg-muted">
        <img
          src={listing.photos[0] ?? "/images/demo-placeholder-1.svg"}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {listing.verified && (
            <Badge tone="verified">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Verified
            </Badge>
          )}
          {listing.isDemo && <Badge tone="demo">DEMO</Badge>}
        </div>
        {onToggleShortlist && (
          <button
            type="button"
            onClick={() => onToggleShortlist(listing.id)}
            aria-label={shortlisted ? "Remove from shortlist" : "Save to shortlist"}
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-ink shadow-xs hover:bg-white cursor-pointer"
          >
            <Heart
              className={`h-4 w-4 ${shortlisted ? "fill-danger text-danger" : "text-ink-secondary"}`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-lg font-bold text-ink">
              {formatInrFromPaise(listing.pricePaise, { compact: true })}
            </p>
            {listing.pricePerSqftPaise && (
              <p className="text-xs text-ink-muted">
                {formatInrFromPaise(listing.pricePerSqftPaise)} / sq ft
              </p>
            )}
          </div>
          <Badge tone="neutral">{listing.sellerType}</Badge>
        </div>

        <h3 className="mt-2 text-sm font-semibold text-ink line-clamp-2">
          <Link href={`/listings/${listing.id}`} className="hover:text-accent">
            {listing.title}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-ink-secondary">
          {listing.societyName} · {listing.microMarketName}
        </p>

        <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-muted">
          {listing.bhk && <span>{listing.bhk} BHK</span>}
          {listing.carpetAreaSqft && <span>· {listing.carpetAreaSqft} sq ft carpet</span>}
          <span>· {listing.possessionStatus === "READY" ? "Ready" : "Under Construction"}</span>
        </div>

        <div className="mt-auto pt-4">
          <Link
            href={`/listings/${listing.id}`}
            className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover min-h-[44px]"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
