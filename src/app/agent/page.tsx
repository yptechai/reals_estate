"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Phone, MessageCircle, KanbanSquare, Calendar } from "lucide-react";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { formatIstDateTime } from "@/shared/utils/date";
import { formatInrFromPaise, paiseToRupees } from "@/shared/utils/money";
import {
  DEAL_STAGE_LABELS,
  DEAL_STAGE_ORDER,
  PROOF_REQUIRED_STAGES,
} from "@/modules/deals/state-machine";
import type { DealStage } from "@/shared/types";
import type {
  DemoCallLogRecord,
  DemoDealRecord,
  DemoLeadRecord,
  DemoVisitRecord,
} from "@/shared/store/demo-store";

interface VisitWithLinks extends DemoVisitRecord {
  buyerWhatsAppUrl: string;
  sellerWhatsAppUrl: string;
}

export default function AgentCrmPage() {
  const [visits, setVisits] = useState<VisitWithLinks[]>([]);
  const [leads, setLeads] = useState<DemoLeadRecord[]>([]);
  const [deals, setDeals] = useState<DemoDealRecord[]>([]);
  const [callLogs, setCallLogs] = useState<DemoCallLogRecord[]>([]);
  const [selectedDeal, setSelectedDeal] = useState<DemoDealRecord | null>(null);
  const [targetStage, setTargetStage] = useState<DealStage>("TOKEN_PAID");
  const [stageNote, setStageNote] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [agreedPriceRupees, setAgreedPriceRupees] = useState("");
  const [lostReason, setLostReason] = useState("");

  const [callLeadId, setCallLeadId] = useState("");
  const [callSummary, setCallSummary] = useState("");

  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadCrm() {
    const res = await fetch("/api/agent/crm");
    const data = await res.json();
    setVisits(data.visits ?? []);
    setLeads(data.leads ?? []);
    setDeals(data.deals ?? []);
    setCallLogs(data.callLogs ?? []);
    if (data.leads?.[0]?.id && !callLeadId) setCallLeadId(data.leads[0].id);
  }

  useEffect(() => {
    loadCrm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateVisitStatus(
    id: string,
    status: DemoVisitRecord["status"],
    interestLevel?: number
  ) {
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/agent/visits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, interestLevel, outcome: `Marked ${status}` }),
    });
    if (res.ok) {
      setMessage(`Visit updated to ${status}.`);
      await loadCrm();
    }
  }

  async function logCall(e: React.FormEvent) {
    e.preventDefault();
    if (!callLeadId || !callSummary) return;
    const res = await fetch("/api/agent/calls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadId: callLeadId, direction: "OUTBOUND", summary: callSummary }),
    });
    if (res.ok) {
      setCallSummary("");
      setMessage("Call logged.");
      await loadCrm();
    }
  }

  async function moveDealStage(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDeal) return;
    setError(null);
    setMessage(null);
    const res = await fetch(`/api/deals/${selectedDeal.id}/stage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toStage: targetStage,
        note: stageNote,
        proofFileName: proofFileName || null,
        lostReason: lostReason || null,
        agreedPriceRupees: agreedPriceRupees ? Number(agreedPriceRupees) : null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Stage change rejected.");
      return;
    }
    setMessage(`Deal moved to ${targetStage}.`);
    setStageNote("");
    setProofFileName("");
    setLostReason("");
    setSelectedDeal(null);
    await loadCrm();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Agent CRM &amp; Deal Pipeline</h1>
          <p className="text-sm text-ink-secondary">
            Only staff (agents &amp; admins) see contact details of both sides. Every visit and stage move is logged.
          </p>
        </div>
        <div className="flex gap-3 text-sm font-medium">
          <Link href="/admin/invoices" className="text-accent hover:underline">
            Invoices
          </Link>
          <Link href="/admin/kpis" className="text-accent hover:underline">
            Admin KPIs
          </Link>
        </div>
      </div>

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

      {/* Visits */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-ink flex items-center gap-2">
          <Calendar className="h-5 w-5 text-accent" aria-hidden="true" />
          Visits ({visits.length})
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {visits.map((v) => (
            <Card key={v.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-ink text-sm">{v.listingTitle}</p>
                  <p className="text-xs text-ink-muted">{formatIstDateTime(v.slotStart)}</p>
                </div>
                <Badge tone={v.status === "COMPLETED" ? "verified" : v.status === "NO_SHOW" ? "danger" : "warn"}>
                  {v.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-ink-secondary bg-muted/50 rounded-lg p-2.5">
                <div>
                  <span className="text-ink-muted">Buyer:</span> {v.buyerName} ({v.buyerPhone})
                </div>
                <div>
                  <span className="text-ink-muted">Seller:</span> {v.sellerName} ({v.sellerPhone})
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={v.buyerWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-line-strong px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-muted"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  WA Buyer
                </a>
                <a
                  href={v.sellerWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-line-strong px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-muted"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  WA Seller
                </a>
                <Button size="sm" variant="secondary" onClick={() => updateVisitStatus(v.id, "CONFIRMED")}>
                  Confirm
                </Button>
                <Button size="sm" variant="accent" onClick={() => updateVisitStatus(v.id, "COMPLETED", 4)}>
                  Complete (4/5)
                </Button>
                <Button size="sm" variant="danger" onClick={() => updateVisitStatus(v.id, "NO_SHOW")}>
                  No-show
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Deal Pipeline Kanban */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-ink flex items-center gap-2">
          <KanbanSquare className="h-5 w-5 text-primary" aria-hidden="true" />
          Deal Pipeline (Forward-only + Proofs)
        </h2>
        <div className="grid gap-3 overflow-x-auto sm:grid-cols-2 lg:grid-cols-6">
          {DEAL_STAGE_ORDER.map((stage) => {
            const stageDeals = deals.filter((d) => d.stage === stage);
            return (
              <div key={stage} className="rounded-xl border border-line bg-muted/40 p-3 min-h-[160px]">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold text-ink">{DEAL_STAGE_LABELS[stage]}</span>
                  <Badge tone="neutral">{stageDeals.length}</Badge>
                </div>
                <div className="space-y-2">
                  {stageDeals.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setSelectedDeal(d);
                        setAgreedPriceRupees(
                          d.agreedPricePaise ? String(Math.round(paiseToRupees(d.agreedPricePaise))) : ""
                        );
                        setError(null);
                      }}
                      className="w-full rounded-lg border border-line bg-surface p-2.5 text-left text-xs hover:border-primary cursor-pointer"
                    >
                      <p className="font-semibold text-ink line-clamp-2">{d.listingTitle}</p>
                      <p className="mt-1 text-ink-muted">{d.buyerName}</p>
                      {d.agreedPricePaise && (
                        <p className="mt-1 font-semibold text-accent">
                          {formatInrFromPaise(d.agreedPricePaise, { compact: true })}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {selectedDeal && (
          <Card className="mt-4">
            <h3 className="text-base font-bold text-ink">
              Update Deal Stage: {selectedDeal.listingTitle}
            </h3>
            <p className="text-xs text-ink-muted">
              Current stage: <strong>{selectedDeal.stage}</strong> · Stages from TOKEN_PAID onward require proof upload.
            </p>
            <form onSubmit={moveDealStage} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-ink">Target Stage</label>
                <select
                  value={targetStage}
                  onChange={(e) => setTargetStage(e.target.value as DealStage)}
                  className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
                >
                  {DEAL_STAGE_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {DEAL_STAGE_LABELS[s]}
                    </option>
                  ))}
                  <option value="CLOSED_LOST">Closed Lost</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">Agreed Price (₹)</label>
                <input
                  type="number"
                  value={agreedPriceRupees}
                  onChange={(e) => setAgreedPriceRupees(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink">
                  Proof File {PROOF_REQUIRED_STAGES.includes(targetStage) ? "*" : "(optional)"}
                </label>
                <input
                  value={proofFileName}
                  onChange={(e) => setProofFileName(e.target.value)}
                  placeholder="e.g. token-receipt.pdf"
                  className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-ink">Mandatory Note *</label>
                <input
                  required
                  value={stageNote}
                  onChange={(e) => setStageNote(e.target.value)}
                  placeholder="Describe what happened..."
                  className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
                />
              </div>
              {targetStage === "CLOSED_LOST" && (
                <div>
                  <label className="block text-xs font-medium text-ink">Lost Reason *</label>
                  <input
                    required
                    value={lostReason}
                    onChange={(e) => setLostReason(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
                  />
                </div>
              )}
              <div className="flex items-end gap-2">
                <Button type="submit" variant="accent">
                  Update Stage
                </Button>
                <Button type="button" variant="secondary" onClick={() => setSelectedDeal(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}
      </section>

      {/* Call Logs */}
      <section className="grid gap-5 md:grid-cols-2">
        <Card>
          <h2 className="text-base font-bold text-ink flex items-center gap-2">
            <Phone className="h-4 w-4 text-primary" aria-hidden="true" />
            Log Call
          </h2>
          <form onSubmit={logCall} className="mt-3 space-y-3">
            <select
              value={callLeadId}
              onChange={(e) => setCallLeadId(e.target.value)}
              className="w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
            >
              {leads.map((ld) => (
                <option key={ld.id} value={ld.id}>
                  {ld.buyerName} — {ld.listingTitle}
                </option>
              ))}
            </select>
            <input
              required
              value={callSummary}
              onChange={(e) => setCallSummary(e.target.value)}
              placeholder="Call summary..."
              className="w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
            />
            <Button type="submit" size="sm">
              Save Call Log
            </Button>
          </form>
        </Card>
        <Card>
          <h2 className="text-base font-bold text-ink">Recent Call Logs ({callLogs.length})</h2>
          <ul className="mt-3 space-y-2 text-xs">
            {callLogs.slice(0, 6).map((cl) => (
              <li key={cl.id} className="rounded-lg bg-muted/50 p-2">
                <span className="font-semibold text-ink">{cl.direction}</span> · {cl.summary}
                <span className="block text-[11px] text-ink-muted">{formatIstDateTime(cl.createdAt)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </div>
  );
}
