"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { formatInrFromPaise } from "@/shared/utils/money";
import { formatIstDateTime } from "@/shared/utils/date";
import { CHECKLIST_LABELS } from "@/modules/verification/checklist";
import type { DemoListingRecord, DemoSellerRecord } from "@/shared/store/demo-store";

export default function AdminVerificationPage() {
  const [checklistItems, setChecklistItems] = useState<string[]>([]);
  const [queue, setQueue] = useState<DemoListingRecord[]>([]);
  const [sellers, setSellers] = useState<DemoSellerRecord[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tickMap, setTickMap] = useState<Record<string, boolean>>({});
  const [comment, setComment] = useState("");
  const [reraDate, setReraDate] = useState(new Date().toISOString().slice(0, 10));
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadQueue() {
    setLoading(true);
    const res = await fetch("/api/admin/verification");
    const data = await res.json();
    setChecklistItems(data.checklistItems ?? []);
    setQueue(data.queue ?? []);
    setSellers(data.sellers ?? []);
    if (data.queue?.[0]?.id && !selectedId) {
      setSelectedId(data.queue[0].id);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadQueue();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selected = queue.find((q) => q.id === selectedId) ?? queue[0] ?? null;

  async function handleListingAction(action: "APPROVE" | "REQUEST_CHANGES" | "REJECT") {
    if (!selected) return;
    setError(null);
    setMessage(null);
    const checks = checklistItems.map((item) => ({
      item,
      passed: Boolean(tickMap[item]),
    }));

    const res = await fetch(`/api/admin/verification/${selected.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        comment,
        reraCheckedAt: reraDate ? new Date(reraDate).toISOString() : null,
        checks,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Action failed.");
      return;
    }
    setMessage(`Listing ${selected.id}: ${action} recorded and written to audit log.`);
    setComment("");
    setTickMap({});
    setSelectedId(null);
    await loadQueue();
  }

  async function handleKycDecision(sellerId: string, status: "APPROVED" | "REJECTED") {
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/admin/sellers/${sellerId}/kyc`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "KYC update failed.");
      return;
    }
    setMessage(`Seller ${sellerId} KYC marked ${status}.`);
    await loadQueue();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Admin Verification Queue</h1>
          <p className="text-sm text-ink-secondary">
            FIFO queue (oldest first). Verified badge is enabled ONLY when every checklist item passes.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/settings" className="text-sm font-medium text-accent hover:underline">
            Settings
          </Link>
          <Link href="/admin/audit-log" className="text-sm font-medium text-accent hover:underline">
            Audit Log
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}
      {message && (
        <div className="mt-4 rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-sm text-accent">
          {message}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-ink-muted">
            Pending Queue ({queue.length})
          </h2>
          {loading ? (
            <p className="text-sm text-ink-muted">Loading queue...</p>
          ) : queue.length === 0 ? (
            <Card className="text-sm text-ink-muted">Queue is clear — no listings pending verification.</Card>
          ) : (
            queue.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setTickMap({});
                  setError(null);
                  setMessage(null);
                }}
                className={`w-full rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  selected?.id === item.id
                    ? "border-primary bg-primary/5"
                    : "border-line bg-surface hover:bg-muted/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">{item.title}</span>
                  <Badge tone="warn">{item.status === "NEEDS_CHANGES" ? "CHANGES" : "PENDING"}</Badge>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {item.microMarketName} · {formatInrFromPaise(item.pricePaise, { compact: true })} · {item.sellerType}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  Submitted: {formatIstDateTime(item.createdAt)}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-2 space-y-6">
          {selected && (
            <Card className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                    {selected.title}
                    {selected.isDemo && <Badge tone="demo">DEMO</Badge>}
                  </h2>
                  <p className="text-xs text-ink-muted">
                    Society: {selected.societyName} · Private Address: {selected.address} · Flat: {selected.flatNumber ?? "N/A"}
                  </p>
                </div>
                <div className="text-sm font-bold text-ink">
                  {formatInrFromPaise(selected.pricePaise, { compact: true })}
                </div>
              </div>

              <div className="grid gap-3 rounded-lg bg-muted/50 p-3 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-ink-muted">Seller:</span>{" "}
                  <strong className="text-ink">{selected.sellerName} ({selected.sellerType})</strong>
                </div>
                <div>
                  <span className="text-ink-muted">RERA:</span>{" "}
                  <strong className="text-ink">{selected.reraNo ?? "Not provided"}</strong>
                </div>
                <div>
                  <span className="text-ink-muted">Private Docs:</span>{" "}
                  <strong className="text-ink">{selected.privateDocs.length} file(s)</strong>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-ink flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                  Verification Checklist
                </h3>
                {checklistItems.map((item) => (
                  <label
                    key={item}
                    className="flex items-start gap-2.5 rounded-lg border border-line p-2.5 text-sm cursor-pointer hover:bg-muted/30"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(tickMap[item])}
                      onChange={(e) =>
                        setTickMap((prev) => ({ ...prev, [item]: e.target.checked }))
                      }
                      className="mt-0.5 h-4 w-4 accent-accent"
                    />
                    <span>{CHECKLIST_LABELS[item] ?? item}</span>
                  </label>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-ink">
                    Gujarat RERA Manual Check Date
                  </label>
                  <input
                    type="date"
                    value={reraDate}
                    onChange={(e) => setReraDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink">
                    Review Comment / Reason (required for changes/reject)
                  </label>
                  <input
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add audit note..."
                    className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button variant="accent" onClick={() => handleListingAction("APPROVE")}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Approve &amp; Mark Verified
                </Button>
                <Button variant="secondary" onClick={() => handleListingAction("REQUEST_CHANGES")}>
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  Request Changes
                </Button>
                <Button variant="danger" onClick={() => handleListingAction("REJECT")}>
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  Reject
                </Button>
              </div>
            </Card>
          )}

          <Card>
            <h2 className="text-base font-bold text-ink">Seller KYC Queue</h2>
            <div className="mt-3 divide-y divide-line">
              {sellers.map((s) => (
                <div key={s.userId} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {s.name}{" "}
                      <Badge tone="neutral" className="ml-1">
                        {s.subtype}
                      </Badge>
                    </p>
                    <p className="text-xs text-ink-muted">
                      {s.kycDocType ?? "KYC"} · {s.kycDocPath ?? "No doc"} · {s.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={s.kycStatus === "APPROVED" ? "verified" : s.kycStatus === "REJECTED" ? "danger" : "warn"}
                    >
                      {s.kycStatus}
                    </Badge>
                    {s.kycStatus !== "APPROVED" && (
                      <Button size="sm" variant="accent" onClick={() => handleKycDecision(s.userId, "APPROVED")}>
                        Approve KYC
                      </Button>
                    )}
                    {s.kycStatus !== "REJECTED" && (
                      <Button size="sm" variant="secondary" onClick={() => handleKycDecision(s.userId, "REJECTED")}>
                        Reject
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
