"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Map, List, BookmarkPlus, Heart } from "lucide-react";
import { ListingCard } from "@/modules/search/components/listing-card";
import { LeafletSearchMap } from "@/modules/search/components/leaflet-map";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import type { PublicListingView } from "@/modules/search/projector";
import type { MicroMarket } from "@/shared/types";

function SearchPageInner() {
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [listings, setListings] = useState<PublicListingView[]>([]);
  const [microMarkets, setMicroMarkets] = useState<MicroMarket[]>([]);
  const [shortlistIds, setShortlistIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [microMarket, setMicroMarket] = useState(searchParams.get("microMarket") ?? "");
  const [bhk, setBhk] = useState(searchParams.get("bhk") ?? "");
  const [propertyType, setPropertyType] = useState(searchParams.get("propertyType") ?? "");
  const [possessionStatus, setPossessionStatus] = useState("");
  const [maxBudget, setMaxBudget] = useState(searchParams.get("maxBudget") ?? "");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState("newest");

  const [alertEmail, setAlertEmail] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const runSearch = useCallback(async () => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (microMarket) qs.set("microMarket", microMarket);
    if (bhk) qs.set("bhk", bhk);
    if (propertyType) qs.set("propertyType", propertyType);
    if (possessionStatus) qs.set("possessionStatus", possessionStatus);
    if (maxBudget) qs.set("maxBudget", maxBudget);
    if (verifiedOnly) qs.set("verifiedOnly", "true");
    if (sort) qs.set("sort", sort);

    const res = await fetch(`/api/listings/search?${qs.toString()}`);
    const data = await res.json();
    setListings(data.listings ?? []);
    setMicroMarkets(data.microMarkets ?? []);
    setLoading(false);
  }, [microMarket, bhk, propertyType, possessionStatus, maxBudget, verifiedOnly, sort]);

  useEffect(() => {
    runSearch();
  }, [runSearch]);

  useEffect(() => {
    fetch("/api/buyer/shortlist")
      .then((r) => r.json())
      .then((data) => setShortlistIds(data.ids ?? []));
  }, []);

  async function toggleShortlist(listingId: string) {
    const res = await fetch("/api/buyer/shortlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId }),
    });
    const data = await res.json();
    if (res.ok) setShortlistIds(data.ids ?? []);
  }

  async function saveCurrentSearch(e: React.FormEvent) {
    e.preventDefault();
    setSaveMessage(null);
    const res = await fetch("/api/buyer/saved-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `${microMarket || "Surat"} ${bhk ? `${bhk} BHK` : "Homes"}`,
        alertEmail,
        filters: { microMarket, bhk, propertyType, possessionStatus, maxBudget, verifiedOnly },
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setSaveMessage("Saved search created! Email alerts will notify you when matching listings publish.");
      setAlertEmail("");
    } else {
      setSaveMessage(data.error ?? "Failed to save search.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Search Homes in Surat (Sale Only)</h1>
          <p className="text-sm text-ink-secondary">
            {listings.length} listing{listings.length === 1 ? "" : "s"} found · Seller contact details remain private.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/shortlist"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm font-medium text-ink min-h-[44px]"
          >
            <Heart className="h-4 w-4 text-danger" aria-hidden="true" />
            Shortlist ({shortlistIds.length})
          </Link>
          <div className="inline-flex rounded-lg border border-line-strong bg-surface p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium cursor-pointer ${
                viewMode === "list" ? "bg-primary text-white" : "text-ink-secondary"
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
              List
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium cursor-pointer ${
                viewMode === "map" ? "bg-primary text-white" : "text-ink-secondary"
              }`}
            >
              <Map className="h-4 w-4" aria-hidden="true" />
              Map
            </button>
          </div>
        </div>
      </div>

      <Card className="mt-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <select
            aria-label="Micro-market"
            value={microMarket}
            onChange={(e) => setMicroMarket(e.target.value)}
            className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
          >
            <option value="">All Surat Areas</option>
            {microMarkets.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            aria-label="BHK"
            value={bhk}
            onChange={(e) => setBhk(e.target.value)}
            className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
          >
            <option value="">Any BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4 BHK</option>
          </select>

          <select
            aria-label="Property Type"
            value={propertyType}
            onChange={(e) => setPropertyType(e.target.value)}
            className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
          >
            <option value="">All Types</option>
            <option value="FLAT">Flat</option>
            <option value="HOUSE">House</option>
            <option value="VILLA">Villa</option>
          </select>

          <select
            aria-label="Possession Status"
            value={possessionStatus}
            onChange={(e) => setPossessionStatus(e.target.value)}
            className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
          >
            <option value="">Ready / Under Const.</option>
            <option value="READY">Ready to Move</option>
            <option value="UNDER_CONSTRUCTION">Under Construction</option>
          </select>

          <select
            aria-label="Max Budget"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
          >
            <option value="">Max Budget</option>
            <option value="4000000">Up to ₹40 L</option>
            <option value="6500000">Up to ₹65 L</option>
            <option value="10000000">Up to ₹1 Cr</option>
            <option value="15000000">Up to ₹1.5 Cr</option>
          </select>

          <select
            aria-label="Sort by"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
          >
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="ppsf_asc">₹/sq ft: Low to High</option>
          </select>
        </div>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Verified checklist passed only
          </label>

          <form onSubmit={saveCurrentSearch} className="flex w-full sm:w-auto flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <input
              type="email"
              required
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              placeholder="Email for new match alerts"
              className="w-full sm:w-56 rounded-lg border border-line-strong px-3 py-2 text-xs tap-target"
            />
            <Button type="submit" size="sm" variant="secondary" className="w-full sm:w-auto min-h-[44px]">
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              Save Search
            </Button>
          </form>
        </div>

        {saveMessage && (
          <p className="mt-2 text-xs font-medium text-accent">{saveMessage}</p>
        )}
      </Card>

      <div className="mt-6">
        {loading ? (
          <p className="text-sm text-ink-muted">Loading Surat listings...</p>
        ) : listings.length === 0 ? (
          <Card className="text-center py-10 text-sm text-ink-muted">
            No listings match these filters. Try clearing one or two filters.
          </Card>
        ) : viewMode === "map" ? (
          <LeafletSearchMap listings={listings} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                shortlisted={shortlistIds.includes(item.id)}
                onToggleShortlist={toggleShortlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-sm text-ink-muted">Loading search...</div>}>
      <SearchPageInner />
    </Suspense>
  );
}
