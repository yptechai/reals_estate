"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import type { AppSettings, CommissionSettings } from "@/shared/types";

export default function AdminSettingsPage() {
  const [commission, setCommission] = useState<CommissionSettings | null>(null);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  const [sellerPct, setSellerPct] = useState("");
  const [buyerPct, setBuyerPct] = useState("");
  const [gstPct, setGstPct] = useState("18");
  const [gstin, setGstin] = useState("");
  const [sacCode, setSacCode] = useState("9972");
  const [companyName, setCompanyName] = useState("PropertyQ");
  const [stampDutyPct, setStampDutyPct] = useState("4.9");
  const [regFeePct, setRegFeePct] = useState("1.0");
  const [expiryDays, setExpiryDays] = useState("90");
  const [minPhotos, setMinPhotos] = useState("5");
  const [enablePlots, setEnablePlots] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.commissionSettings) {
          const c = data.commissionSettings as CommissionSettings;
          setCommission(c);
          setSellerPct(c.seller_pct === null ? "" : String(c.seller_pct));
          setBuyerPct(c.buyer_pct === null ? "" : String(c.buyer_pct));
          setGstPct(String(c.gst_pct ?? 18));
          setGstin(c.gstin ?? "");
          setSacCode(c.sac_code ?? "9972");
          setCompanyName(c.company_name ?? "PropertyQ");
        }
        if (data.appSettings) {
          const a = data.appSettings as AppSettings;
          setAppSettings(a);
          setStampDutyPct(String(a.stamp_duty_pct));
          setRegFeePct(String(a.registration_fee_pct));
          setExpiryDays(String(a.listing_expiry_days));
          setMinPhotos(String(a.min_listing_photos));
          setEnablePlots(Boolean(a.enable_plots));
        }
      });
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        commissionSettings: {
          seller_pct: sellerPct === "" ? null : Number(sellerPct),
          buyer_pct: buyerPct === "" ? null : Number(buyerPct),
          gst_pct: Number(gstPct),
          gstin: gstin.trim() === "" ? null : gstin.trim(),
          sac_code: sacCode.trim(),
          company_name: companyName.trim(),
          company_state: "Gujarat",
        },
        appSettings: appSettings
          ? {
              ...appSettings,
              stamp_duty_pct: Number(stampDutyPct),
              registration_fee_pct: Number(regFeePct),
              listing_expiry_days: Number(expiryDays),
              min_listing_photos: Number(minPhotos),
              enable_plots: enablePlots,
            }
          : undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Failed to save settings.");
      return;
    }
    setCommission(data.commissionSettings);
    setAppSettings(data.appSettings);
    setMessage("Settings saved and written to history & audit log.");
  }

  const invoiceReady =
    commission &&
    commission.seller_pct !== null &&
    commission.buyer_pct !== null &&
    Boolean(commission.gstin);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Admin Settings &amp; Feature Flags</h1>
          <p className="text-sm text-ink-secondary">
            All commission, GST, stamp duty, expiry rules, and feature flags live here — never hardcoded.
          </p>
        </div>
        <Link href="/admin/verification" className="text-sm font-medium text-accent hover:underline">
          Verification Queue
        </Link>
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

      <form onSubmit={saveSettings} className="mt-6 space-y-6">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Commission &amp; GST Billing</h2>
            <Badge tone={invoiceReady ? "verified" : "warn"}>
              {invoiceReady ? "INVOICING READY" : "INVOICING BLOCKED"}
            </Badge>
          </div>
          {!invoiceReady && (
            <p className="text-xs text-warn bg-warn-soft border border-warn/25 rounded-lg px-3 py-2">
              Invoice generation is blocked until <strong>seller %</strong>, <strong>buyer %</strong>, and <strong>GSTIN</strong> are configured.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-ink">Seller Commission %</label>
              <input
                type="number"
                step="0.01"
                value={sellerPct}
                onChange={(e) => setSellerPct(e.target.value)}
                placeholder="Not set"
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Buyer Commission %</label>
              <input
                type="number"
                step="0.01"
                value={buyerPct}
                onChange={(e) => setBuyerPct(e.target.value)}
                placeholder="Not set"
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">GST %</label>
              <input
                type="number"
                step="0.01"
                value={gstPct}
                onChange={(e) => setGstPct(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-ink">Company GSTIN</label>
              <input
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                placeholder="e.g. 24AAAAA0000A1Z5"
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">SAC Code</label>
              <input
                value={sacCode}
                onChange={(e) => setSacCode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Legal Entity Name</label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink">Marketplace Rules &amp; Feature Flags</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-sm font-medium text-ink">Stamp Duty %</label>
              <input
                type="number"
                step="0.1"
                value={stampDutyPct}
                onChange={(e) => setStampDutyPct(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Registration Fee %</label>
              <input
                type="number"
                step="0.1"
                value={regFeePct}
                onChange={(e) => setRegFeePct(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Expiry Days</label>
              <input
                type="number"
                value={expiryDays}
                onChange={(e) => setExpiryDays(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink">Min Photos</label>
              <input
                type="number"
                value={minPhotos}
                onChange={(e) => setMinPhotos(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2.5 text-sm tap-target"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 rounded-lg border border-line p-3 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={enablePlots}
              onChange={(e) => setEnablePlots(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            <span>
              <strong>ENABLE_PLOTS</strong> — Allow plots/land listings (default OFF until legal checks are ready)
            </span>
          </label>
        </Card>

        <Button type="submit" size="lg">
          Save Settings
        </Button>
      </form>
    </div>
  );
}
