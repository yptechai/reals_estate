"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { ListingCard } from "@/modules/search/components/listing-card";
import { Card } from "@/shared/components/ui/card";
import type { PublicListingView } from "@/modules/search/projector";
import type { DemoSavedSearch } from "@/shared/store/demo-store";

export default function ShortlistPage() {
  const [listings, setListings] = useState<PublicListingView[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [savedSearches, setSavedSearches] = useState<DemoSavedSearch[]>([]);

  async function loadAll() {
    const [sRes, ssRes] = await Promise.all([
      fetch("/api/buyer/shortlist"),
      fetch("/api/buyer/saved-searches"),
    ]);
    const sData = await sRes.json();
    const ssData = await ssRes.json();
    setListings(sData.listings ?? []);
    setIds(sData.ids ?? []);
    setSavedSearches(ssData.savedSearches ?? []);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function toggleShortlist(listingId: string) {
    await fetch("/api/buyer/shortlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId }),
    });
    await loadAll();
  }

  async function deleteSearch(id: string) {
    await fetch(`/api/buyer/saved-searches?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadAll();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">My Shortlist &amp; Saved Searches</h1>
        <p className="text-sm text-ink-secondary">
          Track properties you like and manage email alert searches.
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">Shortlisted Homes ({listings.length})</h2>
        {listings.length === 0 ? (
          <Card className="text-sm text-ink-muted">
            No shortlisted properties yet.{" "}
            <Link href="/search" className="text-accent underline">
              Browse Surat homes
            </Link>
          </Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((item) => (
              <ListingCard
                key={item.id}
                listing={item}
                shortlisted={ids.includes(item.id)}
                onToggleShortlist={toggleShortlist}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-ink">Saved Searches ({savedSearches.length})</h2>
        {savedSearches.length === 0 ? (
          <Card className="text-sm text-ink-muted">
            Save a filter combination on the Search page to receive email alerts for new matching listings.
          </Card>
        ) : (
          <div className="space-y-3">
            {savedSearches.map((ss) => (
              <Card key={ss.id} className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{ss.name}</p>
                  <p className="text-xs text-ink-muted">
                    Alert email: {ss.alertEmail} · Filters: <code>{JSON.stringify(ss.filters)}</code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteSearch(ss.id)}
                  aria-label="Delete saved search"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line hover:bg-danger-soft hover:text-danger cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
