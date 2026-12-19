"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import type { SellerSubtype } from "@/shared/types";

export default function SellerOnboardingPage() {
  const [subtype, setSubtype] = useState<SellerSubtype>("OWNER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("Surat");
  const [companyName, setCompanyName] = useState("");
  const [reraProjectNo, setReraProjectNo] = useState("");
  const [reraAgentNo, setReraAgentNo] = useState("");
  const [kycDocType, setKycDocType] = useState("PAN");
  const [kycDocFileName, setKycDocFileName] = useState("");
  const [kycNotes, setKycNotes] = useState("");
  const [consentKyc, setConsentKyc] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentKycStatus, setCurrentKycStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/seller/onboarding")
      .then((r) => r.json())
      .then((data) => {
        if (data.seller) {
          setSubtype(data.seller.subtype);
          setName(data.seller.name);
          setEmail(data.seller.email);
          setCity(data.seller.city || "Surat");
          setCompanyName(data.seller.companyName || "");
          setReraProjectNo(data.seller.reraProjectNo || "");
          setReraAgentNo(data.seller.reraAgentNo || "");
          setCurrentKycStatus(data.seller.kycStatus);
        }
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/seller/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subtype,
          name,
          email,
          city,
          companyName: subtype === "BUILDER" ? companyName : null,
          reraProjectNo: subtype === "BUILDER" ? reraProjectNo : null,
          reraAgentNo: subtype === "BROKER" ? reraAgentNo : null,
          kycDocType,
          kycDocFileName,
          kycNotes,
          consentKyc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to submit KYC.");
        return;
      }
      setCurrentKycStatus(data.seller.kycStatus);
      setStatusMessage("KYC submitted! Status is now PENDING_KYC until an admin approves it.");
    } catch {
      setError("Network error while submitting KYC.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Seller Onboarding &amp; KYC</h1>
          <p className="text-sm text-ink-secondary">
            Only APPROVED sellers can submit listings for verification and publishing.
          </p>
        </div>
        <Link href="/seller" className="text-sm font-medium text-accent hover:underline">
          Back to dashboard
        </Link>
      </div>

      {currentKycStatus && (
        <div className="mb-4 flex items-center gap-2 text-sm">
          <span className="text-ink-muted">Current KYC Status:</span>
          <Badge tone={currentKycStatus === "APPROVED" ? "verified" : currentKycStatus === "REJECTED" ? "danger" : "warn"}>
            {currentKycStatus}
          </Badge>
        </div>
      )}

      <Card>
        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </div>
        )}
        {statusMessage && (
          <div className="mb-4 rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-sm text-accent">
            {statusMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-lg border border-warn/30 bg-warn-soft px-3 py-2 text-xs text-warn">
            Privacy rule: Do <strong>NOT</strong> upload or enter full 12-digit Aadhaar numbers. Documents are stored in the private <code>kyc-docs</code> bucket.
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">Seller Subtype</label>
            <select
              value={subtype}
              onChange={(e) => setSubtype(e.target.value as SellerSubtype)}
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm tap-target"
            >
              <option value="OWNER">Individual Owner</option>
              <option value="BUILDER">Builder / Developer</option>
              <option value="BROKER">Broker</option>
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
          </div>

          {subtype === "BUILDER" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-ink">Company Name *</label>
                <input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink">RERA Project Number *</label>
                <input
                  required
                  value={reraProjectNo}
                  onChange={(e) => setReraProjectNo(e.target.value)}
                  placeholder="PR/GJ/SURAT/..."
                  className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
                />
              </div>
            </div>
          )}

          {subtype === "BROKER" && (
            <div>
              <label className="block text-sm font-medium text-ink">RERA Agent Registration Number *</label>
              <input
                required
                value={reraAgentNo}
                onChange={(e) => setReraAgentNo(e.target.value)}
                placeholder="AG/GJ/SURAT/..."
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink">KYC Document Type</label>
              <select
                value={kycDocType}
                onChange={(e) => setKycDocType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm tap-target"
              >
                <option value="PAN">PAN Card</option>
                <option value="PASSPORT">Passport</option>
                <option value="VOTER_ID">Voter ID</option>
                <option value="DRIVING_LICENSE">Driving License</option>
                <option value="OTHER_GOVT_ID">Other Govt ID (masked)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">KYC File (Image / PDF)</label>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setKycDocFileName(e.target.files?.[0]?.name ?? "")}
                className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-xs tap-target"
              />
              {!kycDocFileName && (
                <button
                  type="button"
                  onClick={() => setKycDocFileName("demo-pan-placeholder.pdf")}
                  className="mt-1 text-xs font-medium text-accent underline cursor-pointer"
                >
                  Use demo placeholder file
                </button>
              )}
              {kycDocFileName && (
                <p className="mt-1 text-xs text-ink-muted">Selected: {kycDocFileName}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">Notes (optional, no Aadhaar)</label>
            <textarea
              rows={2}
              value={kycNotes}
              onChange={(e) => setKycNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={consentKyc}
              onChange={(e) => setConsentKyc(e.target.checked)}
              required
              className="mt-0.5 h-4 w-4 accent-accent"
            />
            <span>
              I consent to PropertyQ storing and reviewing my KYC document privately solely for seller verification under the DPDP Act notice.
            </span>
          </label>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Submitting..." : "Submit KYC for Approval"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
