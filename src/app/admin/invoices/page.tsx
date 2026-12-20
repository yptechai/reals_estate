"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileDown, CheckCircle2 } from "lucide-react";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { formatInrFromPaise } from "@/shared/utils/money";
import type { DemoDealRecord, DemoInvoiceRecord } from "@/shared/store/demo-store";
import type { CommissionSettings } from "@/shared/types";

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<DemoInvoiceRecord[]>([]);
  const [deals, setDeals] = useState<DemoDealRecord[]>([]);
  const [settings, setSettings] = useState<CommissionSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function loadData() {
    const [invRes, crmRes] = await Promise.all([
      fetch("/api/invoices"),
      fetch("/api/agent/crm"),
    ]);
    const invData = await invRes.json();
    const crmData = await crmRes.json();
    setInvoices(invData.invoices ?? []);
    setSettings(invData.commissionSettings ?? null);
    setDeals(crmData.deals ?? []);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function generateInvoices(dealId: string) {
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/deals/${dealId}/invoices`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approveAgreedPrice: true }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Invoice generation blocked.");
      return;
    }
    setMessage("Generated seller & buyer GST invoices (PDF ready).");
    await loadData();
  }

  async function markPaid(invoiceId: string) {
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/invoices/${invoiceId}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentMode: "UPI", paymentRef: `DEMO-UTR-${Date.now().toString().slice(-6)}` }),
    });
    if (res.ok) {
      setMessage("Invoice marked PAID.");
      await loadData();
    }
  }

  const registeredDeals = deals.filter((d) => d.stage === "REGISTERED");
  const billingReady =
    settings && settings.seller_pct !== null && settings.buyer_pct !== null && Boolean(settings.gstin);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Commission &amp; GST Invoices</h1>
          <p className="text-sm text-ink-secondary">
            Two invoices (Seller &amp; Buyer) are generated when a deal reaches REGISTERED and settings are configured.
          </p>
        </div>
        <Link href="/admin/settings" className="text-sm font-medium text-accent hover:underline">
          Configure Commission &amp; GSTIN →
        </Link>
      </div>

      {!billingReady && (
        <div className="rounded-lg border border-warn/30 bg-warn-soft px-4 py-3 text-sm text-warn">
          <strong>Invoice generation blocked:</strong> seller %, buyer %, or GSTIN is missing in{" "}
          <Link href="/admin/settings" className="underline font-semibold">
            Admin Settings
          </Link>
          .
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-sm text-accent">
          {message}
        </div>
      )}

      <Card>
        <h2 className="text-base font-bold text-ink">REGISTERED Deals ({registeredDeals.length})</h2>
        {registeredDeals.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">
            No deals are in REGISTERED stage yet. Move a deal through the{" "}
            <Link href="/agent" className="text-accent underline">
              Agent Deal Pipeline
            </Link>{" "}
            with proof uploads to generate invoices.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {registeredDeals.map((d) => {
              const hasInv = invoices.some((i) => i.dealId === d.id);
              return (
                <div key={d.id} className="flex flex-col gap-2 rounded-lg border border-line p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">{d.listingTitle}</p>
                    <p className="text-xs text-ink-muted">
                      Agreed price: {d.agreedPricePaise ? formatInrFromPaise(d.agreedPricePaise) : "Not set"}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={hasInv ? "secondary" : "accent"}
                    onClick={() => generateInvoices(d.id)}
                  >
                    {hasInv ? "View / Check Invoices" : "Approve Price & Generate 2 Invoices"}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Mobile card view */}
      <div className="space-y-3 md:hidden">
        {invoices.length === 0 ? (
          <Card className="text-center text-sm text-ink-muted">No invoices generated yet.</Card>
        ) : (
          invoices.map((inv) => (
            <Card key={inv.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-bold text-ink">{inv.number}</p>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    <Badge tone="neutral">{inv.partyType}</Badge> {inv.partyName}
                  </p>
                </div>
                <Badge tone={inv.status === "PAID" ? "verified" : "warn"}>{inv.status}</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/50 p-2.5 text-xs">
                <div>
                  <p className="text-ink-muted">Base</p>
                  <p className="font-medium text-ink">{formatInrFromPaise(inv.baseAmountPaise)}</p>
                </div>
                <div>
                  <p className="text-ink-muted">GST</p>
                  <p className="font-medium text-ink">{formatInrFromPaise(inv.gstAmountPaise)}</p>
                </div>
                <div>
                  <p className="text-ink-muted">Total</p>
                  <p className="font-bold text-primary">{formatInrFromPaise(inv.totalPaise)}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a
                  href={`/api/invoices/${inv.id}/pdf`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-xs font-semibold text-ink min-h-[44px]"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  Download PDF
                </a>
                {inv.status !== "PAID" && (
                  <Button size="sm" variant="accent" className="flex-1 min-h-[44px]" onClick={() => markPaid(inv.id)}>
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Mark Paid
                  </Button>
                )}
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Desktop table view */}
      <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-muted/60 text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-4 py-3">Invoice No.</th>
              <th className="px-4 py-3">Party</th>
              <th className="px-4 py-3">Base</th>
              <th className="px-4 py-3">GST</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-ink-muted">
                  No invoices generated yet.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-ink">{inv.number}</td>
                  <td className="px-4 py-3">
                    <Badge tone="neutral">{inv.partyType}</Badge>{" "}
                    <span className="text-xs text-ink-secondary">{inv.partyName}</span>
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">
                    {formatInrFromPaise(inv.baseAmountPaise, { includeDecimals: true })}
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">
                    {formatInrFromPaise(inv.gstAmountPaise, { includeDecimals: true })}
                  </td>
                  <td className="px-4 py-3 font-bold text-ink">
                    {formatInrFromPaise(inv.totalPaise, { includeDecimals: true })}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={inv.status === "PAID" ? "verified" : "warn"}>{inv.status}</Badge>
                  </td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    <a
                      href={`/api/invoices/${inv.id}/pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-line-strong px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-muted"
                    >
                      <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                      PDF
                    </a>
                    {inv.status !== "PAID" && (
                      <Button size="sm" variant="accent" onClick={() => markPaid(inv.id)}>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Mark Paid
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
