"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";
import { formatInrFromPaise } from "@/shared/utils/money";

interface KpiResponse {
  microMarkets: Array<{ slug: string; name: string }>;
  listings: {
    total: number;
    verified: number;
    published: number;
    pending: number;
    bySellerType: Record<string, number>;
  };
  visits: {
    total: number;
    confirmed: number;
    completed: number;
    noShow: number;
    noShowRatePct: number;
  };
  leadsCount: number;
  deals: {
    total: number;
    byStage: Record<string, number>;
    closedWon: number;
    closedLost: number;
  };
  commissions: {
    invoicedPaise: number;
    collectedPaise: number;
    invoiceCount: number;
  };
  costPerVerifiedListingPaise: number;
  agentWorkload: Array<{
    agentId: string;
    agentName: string;
    leads: number;
    visits: number;
    activeDeals: number;
  }>;
  agreementsAccepted: number;
}

export default function AdminKpisPage() {
  const [data, setData] = useState<KpiResponse | null>(null);
  const [microMarket, setMicroMarket] = useState("");

  useEffect(() => {
    const qs = microMarket ? `?microMarket=${encodeURIComponent(microMarket)}` : "";
    fetch(`/api/admin/kpis${qs}`)
      .then((r) => r.json())
      .then(setData);
  }, [microMarket]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge tone="demo" className="mb-1">DEMO METRICS</Badge>
          <h1 className="text-2xl font-bold text-ink">Admin KPI Dashboard</h1>
          <p className="text-sm text-ink-secondary">
            Listings, visits, deal funnel, commission invoiced/collected, and agent workload.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            aria-label="Filter by micro-market"
            value={microMarket}
            onChange={(e) => setMicroMarket(e.target.value)}
            className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
          >
            <option value="">All Surat Areas</option>
            {data?.microMarkets.map((m) => (
              <option key={m.slug} value={m.slug}>
                {m.name}
              </option>
            ))}
          </select>
          <Link href="/dashboard" className="text-sm font-medium text-accent hover:underline">
            Dashboard
          </Link>
        </div>
      </div>

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <p className="text-xs font-medium text-ink-muted uppercase">Verified Listings</p>
              <p className="mt-1 text-3xl font-bold text-accent">{data.listings.verified}</p>
              <p className="text-xs text-ink-secondary">
                {data.listings.published} published · {data.listings.pending} pending
              </p>
            </Card>
            <Card>
              <p className="text-xs font-medium text-ink-muted uppercase">Visits &amp; No-Show Rate</p>
              <p className="mt-1 text-3xl font-bold text-ink">{data.visits.total}</p>
              <p className="text-xs text-ink-secondary">
                {data.visits.completed} completed · {data.visits.noShowRatePct}% no-show
              </p>
            </Card>
            <Card>
              <p className="text-xs font-medium text-ink-muted uppercase">Commission Invoiced</p>
              <p className="mt-1 text-3xl font-bold text-primary">
                {formatInrFromPaise(data.commissions.invoicedPaise, { compact: true })}
              </p>
              <p className="text-xs text-ink-secondary">
                Collected: {formatInrFromPaise(data.commissions.collectedPaise, { compact: true })}
              </p>
            </Card>
            <Card>
              <p className="text-xs font-medium text-ink-muted uppercase">Cost / Verified Listing</p>
              <p className="mt-1 text-3xl font-bold text-ink">
                {formatInrFromPaise(data.costPerVerifiedListingPaise)}
              </p>
              <p className="text-xs text-ink-secondary">
                {data.agreementsAccepted} brokerage terms accepted
              </p>
            </Card>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Card>
              <h2 className="text-base font-bold text-ink">Deals by Stage</h2>
              <div className="mt-3 space-y-2 text-sm">
                {Object.entries(data.deals.byStage).map(([stage, count]) => (
                  <div key={stage} className="flex justify-between rounded-lg bg-muted/50 px-3 py-2">
                    <span className="font-medium text-ink">{stage}</span>
                    <Badge tone="primary">{count}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h2 className="text-base font-bold text-ink">Agent Workload</h2>
              <div className="mt-3 space-y-2 text-sm">
                {data.agentWorkload.map((aw) => (
                  <div key={aw.agentId} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                    <span className="font-semibold text-ink">{aw.agentName}</span>
                    <span className="text-xs text-ink-secondary">
                      {aw.leads} leads · {aw.visits} visits · {aw.activeDeals} active deals
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
