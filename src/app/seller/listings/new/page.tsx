"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { formatInrFromPaise, calculatePricePerSqftPaise, rupeesToPaise } from "@/shared/utils/money";
import type { OwnershipType, PossessionStatus, PropertyType } from "@/shared/types";

export default function NewListingPage() {
  const router = useRouter();
  const [enablePlots, setEnablePlots] = useState(false);
  const [minPhotos, setMinPhotos] = useState(5);
  const [microMarkets, setMicroMarkets] = useState<Array<{ slug: string; name: string }>>([]);
  const [termsTemplate, setTermsTemplate] = useState<{ version: string; body_en: string } | null>(null);
  const [sellerKyc, setSellerKyc] = useState<string>("PENDING_KYC");

  const [propertyType, setPropertyType] = useState<PropertyType>("FLAT");
  const [title, setTitle] = useState("");
  const [bhk, setBhk] = useState("3");
  const [carpetAreaSqft, setCarpetAreaSqft] = useState("1250");
  const [superAreaSqft, setSuperAreaSqft] = useState("1600");
  const [priceRupees, setPriceRupees] = useState("6500000");
  const [societyName, setSocietyName] = useState("");
  const [microMarketSlug, setMicroMarketSlug] = useState("vesu");
  const [address, setAddress] = useState("");
  const [flatNumber, setFlatNumber] = useState("");
  const [ownershipType, setOwnershipType] = useState<OwnershipType>("FREEHOLD");
  const [possessionStatus, setPossessionStatus] = useState<PossessionStatus>("READY");
  const [reraNo, setReraNo] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionGu, setDescriptionGu] = useState("");
  const [descriptionHi, setDescriptionHi] = useState("");
  const [photos, setPhotos] = useState<string[]>([
    "/images/demo-placeholder-1.svg",
    "/images/demo-placeholder-2.svg",
    "/images/demo-placeholder-3.svg",
    "/images/demo-placeholder-1.svg",
    "/images/demo-placeholder-2.svg",
  ]);
  const [docFileName, setDocFileName] = useState("demo-ownership-deed.pdf");
  const [acceptSellerTerms, setAcceptSellerTerms] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/seller/listings")
      .then((r) => r.json())
      .then((data) => {
        setEnablePlots(Boolean(data.appSettings?.enablePlots));
        setMinPhotos(data.appSettings?.minListingPhotos ?? 5);
        setMicroMarkets(data.microMarkets ?? []);
        setTermsTemplate(data.activeSellerTemplate ?? null);
        setSellerKyc(data.seller?.kycStatus ?? "PENDING_KYC");
        if (data.microMarkets?.[0]?.slug) setMicroMarketSlug(data.microMarkets[0].slug);
      });
  }, []);

  const computedPpsf = calculatePricePerSqftPaise(
    rupeesToPaise(Number(priceRupees) || 0),
    Number(carpetAreaSqft) || 0
  );

  async function submitListing(saveAsDraft: boolean) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/seller/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          saveAsDraft,
          propertyType,
          title,
          bhk: Number(bhk) || null,
          carpetAreaSqft: Number(carpetAreaSqft) || null,
          superAreaSqft: Number(superAreaSqft) || null,
          priceRupees: Number(priceRupees) || 0,
          societyName,
          microMarketSlug,
          address,
          flatNumber,
          ownershipType,
          possessionStatus,
          reraNo: reraNo || null,
          descriptionEn,
          descriptionGu,
          descriptionHi,
          photos,
          privateDocs: docFileName ? [{ docType: "OWNERSHIP_DEED", fileName: docFileName }] : [],
          acceptSellerTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.reasons ? data.reasons.join(" ") : (data.error ?? "Failed to save listing."));
        return;
      }
      router.push("/seller");
    } catch {
      setError("Network error while saving listing.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Create Sale Listing</h1>
          <p className="text-sm text-ink-secondary">
            Residential properties (flat, house, villa). Plots are {enablePlots ? "ENABLED" : "hidden (ENABLE_PLOTS is OFF)"}.
          </p>
        </div>
        <Link href="/seller" className="text-sm font-medium text-accent hover:underline">
          Back
        </Link>
      </div>

      <div className="mb-4 flex items-center gap-2 text-xs">
        <span className="text-ink-muted">Seller KYC:</span>
        <Badge tone={sellerKyc === "APPROVED" ? "verified" : "warn"}>{sellerKyc}</Badge>
        <span className="text-ink-muted">· Min photos required: {minPhotos}</span>
      </div>

      <Card>
        {error && (
          <div role="alert" className="mb-4 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm tap-target"
              >
                <option value="FLAT">Flat / Apartment</option>
                <option value="HOUSE">Independent House</option>
                <option value="VILLA">Villa / Bungalow</option>
                {enablePlots && <option value="PLOT">Plot / Land</option>}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Micro-market (Surat)</label>
              <select
                value={microMarketSlug}
                onChange={(e) => setMicroMarketSlug(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm tap-target"
              >
                {microMarkets.map((m) => (
                  <option key={m.slug} value={m.slug}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">Listing Title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Spacious 3 BHK Flat in Vesu"
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-sm font-medium text-ink">BHK</label>
              <input
                type="number"
                value={bhk}
                onChange={(e) => setBhk(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Carpet (sq ft)</label>
              <input
                type="number"
                value={carpetAreaSqft}
                onChange={(e) => setCarpetAreaSqft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Super (sq ft)</label>
              <input
                type="number"
                value={superAreaSqft}
                onChange={(e) => setSuperAreaSqft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Asking Price (₹)</label>
              <input
                type="number"
                value={priceRupees}
                onChange={(e) => setPriceRupees(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
              {computedPpsf && (
                <p className="mt-1 text-xs text-accent font-medium">
                  Auto: {formatInrFromPaise(computedPpsf)}/sq ft
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink">Society / Project Name</label>
              <input
                required
                value={societyName}
                onChange={(e) => setSocietyName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">
                Flat / Unit No. (PRIVATE — never shown to buyers)
              </label>
              <input
                value={flatNumber}
                onChange={(e) => setFlatNumber(e.target.value)}
                placeholder="e.g. A-402"
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">
              Full Address (PRIVATE — approximate pin only shown publicly)
            </label>
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-ink">Ownership Type</label>
              <select
                value={ownershipType}
                onChange={(e) => setOwnershipType(e.target.value as OwnershipType)}
                className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm tap-target"
              >
                <option value="FREEHOLD">Freehold</option>
                <option value="CO_OPERATIVE_SOCIETY">Co-operative Society</option>
                <option value="LEASEHOLD">Leasehold</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Possession Status</label>
              <select
                value={possessionStatus}
                onChange={(e) => setPossessionStatus(e.target.value as PossessionStatus)}
                className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm tap-target"
              >
                <option value="READY">Ready to Move</option>
                <option value="UNDER_CONSTRUCTION">Under Construction</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">
                RERA Project No. {possessionStatus === "UNDER_CONSTRUCTION" ? "*" : "(if applicable)"}
              </label>
              <input
                value={reraNo}
                onChange={(e) => setReraNo(e.target.value)}
                placeholder="PR/GJ/SURAT/..."
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink">Description (English) *</label>
            <textarea
              rows={3}
              required
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-ink">Description (Gujarati, optional)</label>
              <textarea
                rows={2}
                value={descriptionGu}
                onChange={(e) => setDescriptionGu(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Description (Hindi, optional)</label>
              <textarea
                rows={2}
                value={descriptionHi}
                onChange={(e) => setDescriptionHi(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-lg border border-line bg-muted/40 p-3 text-xs">
            <p className="font-semibold text-ink">
              Photos ({photos.length} / min {minPhotos}) &amp; Private Ownership Doc
            </p>
            <p className="mt-1 text-ink-muted">
              5 DEMO placeholder photos are pre-attached for quick testing. Private doc: <code>{docFileName}</code>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPhotos((p) => [...p, "/images/demo-placeholder-1.svg"])}
                className="rounded border border-line-strong bg-surface px-2.5 py-1 text-xs font-medium cursor-pointer"
              >
                + Add placeholder photo
              </button>
              <input
                type="text"
                value={docFileName}
                onChange={(e) => setDocFileName(e.target.value)}
                placeholder="Private ownership deed filename"
                className="rounded border border-line-strong bg-surface px-2.5 py-1 text-xs"
              />
            </div>
          </div>

          <div className="rounded-lg border border-warn/30 bg-warn-soft p-3 text-xs text-warn space-y-2">
            <p className="font-semibold">
              Seller Brokerage Terms ({termsTemplate?.version ?? "v1.0-placeholder"})
            </p>
            <p>{termsTemplate?.body_en ?? "PLACEHOLDER: replace with lawyer-approved terms."}</p>
            <label className="flex items-start gap-2 text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={acceptSellerTerms}
                onChange={(e) => setAcceptSellerTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              <span>
                I accept the Seller Brokerage Terms placeholder above. (No legal validity claimed in MVP.)
              </span>
            </label>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              disabled={loading}
              onClick={() => submitListing(true)}
            >
              Save as Draft
            </Button>
            <Button
              variant="accent"
              disabled={loading}
              onClick={() => submitListing(false)}
            >
              {loading ? "Submitting..." : "Submit for Verification"}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
