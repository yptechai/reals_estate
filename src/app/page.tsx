"use client";

import Link from "next/link";
import { ShieldCheck, Lock, FileCheck2, ArrowRight } from "lucide-react";
import { useI18n } from "@/shared/i18n/provider";
import { Badge } from "@/shared/components/ui/badge";
import { Card } from "@/shared/components/ui/card";

export default function HomePage() {
  const { dict } = useI18n();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6 rounded-lg border border-warn/30 bg-warn-soft px-4 py-2.5 text-xs font-medium text-warn">
        {dict.home.demoBanner}
      </div>

      <section className="rounded-2xl bg-primary px-5 py-8 text-white sm:px-12 sm:py-16">
        <Badge tone="verified" className="mb-3 bg-white/15 text-emerald-100 border-white/20">
          {dict.home.eyebrow}
        </Badge>
        <h1 className="max-w-3xl text-2xl font-bold leading-tight tracking-tight sm:text-5xl">
          {dict.home.title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:mt-4 sm:text-lg">
          {dict.home.subtitle}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row">
          <Link
            href="/search"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-base font-semibold text-white hover:opacity-95 transition-opacity min-h-[48px]"
          >
            {dict.home.ctaSearch}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/login?role=SELLER"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white hover:bg-white/20 transition-colors min-h-[48px]"
          >
            {dict.home.ctaSell}
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight text-ink">
          {dict.home.trustTitle}
        </h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <Card>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-soft text-accent">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-ink">
              {dict.home.trust1Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {dict.home.trust1Body}
            </p>
            <p className="mt-3 text-xs text-ink-muted">
              {dict.common.verifiedDisclaimer}
            </p>
          </Card>

          <Card>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-ink">
              {dict.home.trust2Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {dict.home.trust2Body}
            </p>
          </Card>

          <Card>
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-primary">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-ink">
              {dict.home.trust3Title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
              {dict.home.trust3Body}
            </p>
          </Card>
        </div>
      </section>

      <section className="mt-10">
        <Card className="bg-muted/60">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Badge tone="neutral" className="mb-2">
                PHASE 0
              </Badge>
              <h3 className="text-base font-semibold text-ink">
                {dict.home.phase0Title}
              </h3>
              <p className="mt-1 text-sm text-ink-secondary">
                {dict.home.phase0Body}
              </p>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
