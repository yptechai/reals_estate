"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Calendar, CheckCircle2 } from "lucide-react";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";

function BookVisitInner() {
  const params = useSearchParams();
  const listingId = params.get("listingId") ?? "lst-1";

  const [slots, setSlots] = useState<string[]>([]);
  const [template, setTemplate] = useState<{ version: string; body_en: string } | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [preferredDate, setPreferredDate] = useState(
    new Date(Date.now() + 86400_000).toISOString().slice(0, 10)
  );
  const [slotTime, setSlotTime] = useState("11:30");
  const [acceptBuyerTerms, setAcceptBuyerTerms] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    agentName: string;
    listingTitle: string;
    agentWhatsAppUrl: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/visits")
      .then((r) => r.json())
      .then((data) => {
        setSlots(data.visitSlots ?? ["10:00", "11:30", "15:00", "16:30"]);
        if (data.visitSlots?.[0]) setSlotTime(data.visitSlots[0]);
        setTemplate(data.activeBuyerTemplate ?? null);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          buyerName,
          buyerPhone,
          buyerEmail,
          preferredDate,
          slotTime,
          acceptBuyerTerms,
          otpReverified: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to book visit.");
        return;
      }
      setResult({
        agentName: data.visit.agentName,
        listingTitle: data.visit.listingTitle,
        agentWhatsAppUrl: data.agentWhatsAppUrl,
      });
    } catch {
      setError("Network error while booking visit.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <Card className="mx-auto max-w-lg text-center space-y-4">
        <CheckCircle2 className="mx-auto h-10 w-10 text-accent" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-ink">Site Visit Requested</h1>
        <p className="text-sm text-ink-secondary">
          Property: <strong>{result.listingTitle}</strong>
          <br />
          Assigned PropertyQ Agent: <strong>{result.agentName}</strong>
        </p>
        <p className="text-xs text-ink-muted">
          Seller contact details stay private. Our agent will confirm the visit shortly.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <a
            href={result.agentWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white min-h-[44px]"
          >
            Message Agent on WhatsApp
          </a>
          <Link
            href="/search"
            className="inline-flex items-center justify-center rounded-lg border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink min-h-[44px]"
          >
            Back to search
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-lg">
      <div className="flex items-center gap-2 mb-1">
        <Calendar className="h-5 w-5 text-accent" aria-hidden="true" />
        <h1 className="text-xl font-bold text-ink">Book a Free Site Visit</h1>
      </div>
      <p className="text-sm text-ink-secondary">
        A PropertyQ agent is auto-assigned (round-robin) and attends the visit with you.
      </p>

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink">Your Name *</label>
          <input
            required
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-ink">Mobile Number *</label>
            <input
              required
              type="tel"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="9876543210"
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink">Email (optional)</label>
            <input
              type="email"
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-ink">Preferred Date *</label>
            <input
              type="date"
              required
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink">Time Slot *</label>
            <select
              value={slotTime}
              onChange={(e) => setSlotTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm tap-target"
            >
              {slots.map((s) => (
                <option key={s} value={s}>
                  {s} IST
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-lg border border-warn/30 bg-warn-soft p-3 text-xs text-warn space-y-2">
          <p className="font-semibold">
            Buyer Brokerage Terms ({template?.version ?? "v1.0-placeholder"})
          </p>
          <p>{template?.body_en ?? "PLACEHOLDER: replace with lawyer-approved terms."}</p>
          <label className="flex items-start gap-2 text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={acceptBuyerTerms}
              onChange={(e) => setAcceptBuyerTerms(e.target.checked)}
              required
              className="mt-0.5 h-4 w-4 accent-accent"
            />
            <span>
              I accept the Buyer Brokerage Terms placeholder above. (No legal validity claimed in MVP.)
            </span>
          </label>
        </div>

        <Button type="submit" variant="accent" disabled={loading} className="w-full">
          {loading ? "Booking..." : "Confirm Site Visit Request"}
        </Button>
      </form>
    </Card>
  );
}

export default function BookVisitPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Suspense fallback={<p className="text-center text-sm text-ink-muted">Loading...</p>}>
        <BookVisitInner />
      </Suspense>
    </div>
  );
}
