"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useI18n } from "@/shared/i18n/provider";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import type { SellerSubtype } from "@/shared/types";

function LoginFormInner() {
  const { dict } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "SELLER" ? "SELLER" : "BUYER";

  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [role, setRole] = useState<"BUYER" | "SELLER">(initialRole);
  const [sellerSubtype, setSellerSubtype] = useState<SellerSubtype>("OWNER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consentAccount, setConsentAccount] = useState(false);
  const [consentMarketing, setConsentMarketing] = useState(false);
  const [consentAlerts, setConsentAlerts] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Failed to send OTP.");
        return;
      }
      setDevOtp(data.devOtp ?? null);
      if (data.devOtp) setOtp(data.devOtp);
      setStep("otp");
    } catch {
      setError("Network error while sending OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          code: otp,
          role,
          sellerSubtype: role === "SELLER" ? sellerSubtype : undefined,
          name: name || undefined,
          email: email || undefined,
          consentAccount,
          consentMarketing,
          consentAlerts,
          utmSource: searchParams.get("utm_source") ?? undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "OTP verification failed.");
        return;
      }
      router.push(data.redirectTo ?? "/dashboard");
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold text-ink">{dict.auth.loginTitle}</h1>
      <p className="mt-1 text-sm text-ink-secondary">{dict.auth.loginSubtitle}</p>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-danger"
        >
          {error}
        </div>
      )}

      {step === "phone" ? (
        <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("BUYER")}
              className={`rounded-lg border px-3 py-2.5 text-sm font-semibold tap-target cursor-pointer ${
                role === "BUYER"
                  ? "border-primary bg-primary text-white"
                  : "border-line-strong bg-surface text-ink-secondary"
              }`}
            >
              {dict.auth.roleBuyer}
            </button>
            <button
              type="button"
              onClick={() => setRole("SELLER")}
              className={`rounded-lg border px-3 py-2.5 text-sm font-semibold tap-target cursor-pointer ${
                role === "SELLER"
                  ? "border-primary bg-primary text-white"
                  : "border-line-strong bg-surface text-ink-secondary"
              }`}
            >
              {dict.auth.roleSeller}
            </button>
          </div>

          {role === "SELLER" && (
            <div>
              <label className="block text-sm font-medium text-ink">
                {dict.auth.subtypeLabel}
              </label>
              <select
                value={sellerSubtype}
                onChange={(e) => setSellerSubtype(e.target.value as SellerSubtype)}
                className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm text-ink tap-target"
              >
                <option value="OWNER">Owner</option>
                <option value="BUILDER">Builder / Developer</option>
                <option value="BROKER">Broker</option>
              </select>
            </div>
          )}

          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-ink">
              {dict.auth.phoneLabel}
            </label>
            <div className="mt-1 flex items-center rounded-lg border border-line-strong bg-surface focus-within:border-accent">
              <span className="border-r border-line px-3 text-sm font-medium text-ink-muted">
                +91
              </span>
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={dict.auth.phonePlaceholder}
                className="w-full rounded-r-lg bg-transparent px-3 py-2.5 text-base text-ink focus:outline-none tap-target"
              />
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? dict.common.loading : dict.auth.sendOtp}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
          <div className="rounded-lg border border-accent/25 bg-accent-soft px-3 py-2 text-xs text-accent">
            {dict.auth.mockOtpHint}
            {devOtp && (
              <span className="mt-1 block font-mono text-sm font-bold text-ink">
                Dev OTP: {devOtp}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="otp" className="block text-sm font-medium text-ink">
              {dict.auth.otpLabel}
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder={dict.auth.otpPlaceholder}
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-base tracking-widest text-ink tap-target"
            />
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-ink">
              {dict.auth.nameLabel}
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm text-ink tap-target"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-ink">
              {dict.auth.emailLabel}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-sm text-ink tap-target"
            />
          </div>

          <fieldset className="space-y-2.5 rounded-lg border border-line bg-muted/40 p-3 text-xs text-ink-secondary">
            <p className="font-medium text-ink">
              {dict.auth.privacyNotice}{" "}
              <Link href="/legal/privacy" className="underline text-accent">
                {dict.auth.privacyLink}
              </Link>
            </p>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccount}
                onChange={(e) => setConsentAccount(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              <span>{dict.auth.consentAccount}</span>
            </label>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={consentMarketing}
                onChange={(e) => setConsentMarketing(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              <span>{dict.auth.consentMarketing}</span>
            </label>
            <label className="flex items-start gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={consentAlerts}
                onChange={(e) => setConsentAlerts(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-accent"
              />
              <span>{dict.auth.consentAlerts}</span>
            </label>
          </fieldset>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStep("phone")}
              className="w-1/3"
            >
              {dict.common.back}
            </Button>
            <Button type="submit" disabled={loading} className="w-2/3">
              {loading ? dict.common.loading : dict.auth.verifyOtp}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="text-center text-sm text-ink-muted">Loading...</div>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
