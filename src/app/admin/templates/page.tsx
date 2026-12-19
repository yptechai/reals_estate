"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { formatIstDateTime } from "@/shared/utils/date";
import type { DemoAgreementTemplate } from "@/shared/store/demo-store";

export default function AdminTemplatesPage() {
  const [templates, setTemplates] = useState<DemoAgreementTemplate[]>([]);
  const [type, setType] = useState<"BUYER" | "SELLER">("SELLER");
  const [version, setVersion] = useState("v1.1-draft");
  const [bodyEn, setBodyEn] = useState("PLACEHOLDER: replace with lawyer-approved terms.");
  const [bodyGu, setBodyGu] = useState("");
  const [bodyHi, setBodyHi] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function loadTemplates() {
    const res = await fetch("/api/admin/templates");
    const data = await res.json();
    setTemplates(data.templates ?? []);
  }

  useEffect(() => {
    loadTemplates();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch("/api/admin/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        version,
        body_en: bodyEn,
        body_gu: bodyGu,
        body_hi: bodyHi,
      }),
    });
    if (res.ok) {
      setMessage(`Template ${type} ${version} created and marked active.`);
      await loadTemplates();
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Agreement Templates</h1>
          <p className="text-sm text-ink-secondary">
            Versioned buyer and seller brokerage terms. Replace placeholders with lawyer-approved text before launch.
          </p>
        </div>
        <Link href="/dashboard" className="text-sm font-medium text-accent hover:underline">
          Dashboard
        </Link>
      </div>

      {message && (
        <div className="mt-4 rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 text-sm text-accent">
          {message}
        </div>
      )}

      <Card className="mt-6">
        <h2 className="text-base font-bold text-ink">Publish New Template Version</h2>
        <form onSubmit={handleCreate} className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "BUYER" | "SELLER")}
              className="rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm tap-target"
            >
              <option value="SELLER">Seller Brokerage Terms</option>
              <option value="BUYER">Buyer Brokerage Terms</option>
            </select>
            <input
              required
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="e.g. v1.1-lawyer-approved"
              className="rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
            />
          </div>
          <textarea
            rows={3}
            required
            value={bodyEn}
            onChange={(e) => setBodyEn(e.target.value)}
            placeholder="English text"
            className="w-full rounded-lg border border-line-strong px-3 py-2 text-sm"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <textarea
              rows={2}
              value={bodyGu}
              onChange={(e) => setBodyGu(e.target.value)}
              placeholder="Gujarati text (optional)"
              className="w-full rounded-lg border border-line-strong px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={bodyHi}
              onChange={(e) => setBodyHi(e.target.value)}
              placeholder="Hindi text (optional)"
              className="w-full rounded-lg border border-line-strong px-3 py-2 text-sm"
            />
          </div>
          <Button type="submit">Create &amp; Activate Version</Button>
        </form>
      </Card>

      <div className="mt-6 space-y-3">
        {templates.map((t) => (
          <Card key={t.id}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge tone="primary">{t.type}</Badge>
                <span className="font-mono text-sm font-semibold text-ink">{t.version}</span>
                {t.isActive && <Badge tone="verified">ACTIVE</Badge>}
              </div>
              <span className="text-xs text-ink-muted">{formatIstDateTime(t.activeFrom)}</span>
            </div>
            <p className="mt-2 text-xs text-ink-secondary">{t.body_en}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
