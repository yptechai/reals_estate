"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PlusCircle, FileLock2, ShieldCheck, UserCheck } from "lucide-react";
import { Card } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { formatInrFromPaise } from "@/shared/utils/money";
import { LISTING_STATUS_LABELS } from "@/modules/listings/validation";
import type { DemoListingRecord, DemoSellerRecord } from "@/shared/store/demo-store";

export default function SellerDashboardPage() {
  const [seller, setSeller] = useState<DemoSellerRecord | null>(null);
  const [listings, setListings] = useState<DemoListingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/seller/listings")
      .then((r) => r.json())
      .then((data) => {
        setSeller(data.seller ?? null);
        setListings(data.listings ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Seller Dashboard</h1>
          <p className="text-sm text-ink-secondary">
            Buyer contact details are never shown to sellers. All enquiries are coordinated by PropertyQ agents.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/seller/onboarding"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-muted min-h-[44px]"
          >
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            KYC Profile
          </Link>
          <Link
            href="/seller/listings/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white min-h-[44px]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Create Listing
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-ink-muted">Loading seller dashboard...</p>
      ) : (
        <>
          {seller && (
            <Card className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-ink">
                  {seller.name}{" "}
                  <Badge tone="neutral" className="ml-1">
                    {seller.subtype}
                  </Badge>
                </p>
                <p className="text-xs text-ink-muted">
                  {seller.companyName ? `${seller.companyName} · ` : ""}
                  {seller.reraAgentNo ? `RERA Agent: ${seller.reraAgentNo} · ` : ""}
                  {seller.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-ink-muted">KYC Status:</span>
                <Badge
                  tone={
                    seller.kycStatus === "APPROVED"
                      ? "verified"
                      : seller.kycStatus === "REJECTED"
                      ? "danger"
                      : "warn"
                  }
                >
                  {seller.kycStatus}
                </Badge>
              </div>
            </Card>
          )}

          {/* Mobile card view */}
          <div className="mt-6 space-y-3 md:hidden">
            {listings.map((l) => (
              <Card key={l.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{l.title}</p>
                    <p className="text-xs text-ink-muted">
                      {l.societyName} · {l.microMarketName}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-primary">
                    {formatInrFromPaise(l.pricePaise, { compact: true })}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    tone={
                      l.status === "PUBLISHED"
                        ? "verified"
                        : l.status === "REJECTED"
                        ? "danger"
                        : l.status === "PENDING_VERIFICATION" || l.status === "NEEDS_CHANGES"
                        ? "warn"
                        : "neutral"
                    }
                  >
                    {l.verified && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
                    {LISTING_STATUS_LABELS[l.status]}
                  </Badge>
                  {l.isDemo && <Badge tone="demo">DEMO</Badge>}
                  <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                    <FileLock2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {l.privateDocs.length} docs · {l.photos.length} photos
                  </span>
                </div>
                {l.reviewComment && (
                  <p className="rounded-lg bg-warn-soft px-2.5 py-1.5 text-xs text-warn">
                    Admin note: {l.reviewComment}
                  </p>
                )}
              </Card>
            ))}
          </div>

          {/* Desktop table view */}
          <div className="mt-6 hidden overflow-x-auto rounded-xl border border-line bg-surface md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-muted/60 text-xs uppercase text-ink-muted">
                <tr>
                  <th className="px-4 py-3">Listing</th>
                  <th className="px-4 py-3">Micro-market</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Docs &amp; Photos</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {listings.map((l) => (
                  <tr key={l.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink flex items-center gap-2">
                        {l.title}
                        {l.isDemo && <Badge tone="demo">DEMO</Badge>}
                      </div>
                      <div className="text-xs text-ink-muted">
                        {l.societyName}
                        {l.reraNo ? ` · RERA: ${l.reraNo}` : ""}
                      </div>
                      {l.reviewComment && (
                        <p className="mt-1 text-xs text-warn">
                          Admin note: {l.reviewComment}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">{l.microMarketName}</td>
                    <td className="px-4 py-3 font-semibold text-ink">
                      {formatInrFromPaise(l.pricePaise, { compact: true })}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">
                      <span className="inline-flex items-center gap-1">
                        <FileLock2 className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                        {l.privateDocs.length} private docs · {l.photos.length} photos
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        tone={
                          l.status === "PUBLISHED"
                            ? "verified"
                            : l.status === "REJECTED"
                            ? "danger"
                            : l.status === "PENDING_VERIFICATION" || l.status === "NEEDS_CHANGES"
                            ? "warn"
                            : "neutral"
                        }
                      >
                        {l.verified && <ShieldCheck className="h-3 w-3" aria-hidden="true" />}
                        {LISTING_STATUS_LABELS[l.status]}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
