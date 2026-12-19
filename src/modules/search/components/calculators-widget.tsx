"use client";

import { useState } from "react";
import { Card } from "@/shared/components/ui/card";
import { calculateEmi, calculateStampDuty } from "@/modules/search/calculators";
import { formatInrFromPaise, rupeesToPaise } from "@/shared/utils/money";

export function CalculatorsWidget({
  defaultPriceRupees = 50_00_000,
  stampDutyPct,
  registrationFeePct,
}: {
  defaultPriceRupees?: number;
  stampDutyPct: number;
  registrationFeePct: number;
}) {
  const [agreementRupees, setAgreementRupees] = useState(String(defaultPriceRupees));
  const [jantriRupees, setJantriRupees] = useState(String(defaultPriceRupees));
  const [isSoleFemaleBuyer, setIsSoleFemaleBuyer] = useState(false);

  const [loanRupees, setLoanRupees] = useState(String(Math.round(defaultPriceRupees * 0.8)));
  const [interestPct, setInterestPct] = useState("8.75");
  const [tenureYears, setTenureYears] = useState("20");

  const stamp = calculateStampDuty({
    agreementValuePaise: rupeesToPaise(Number(agreementRupees) || 0),
    jantriValuePaise: rupeesToPaise(Number(jantriRupees) || 0),
    stampDutyPct,
    registrationFeePct,
    isSoleFemaleBuyer,
  });

  const emi = calculateEmi({
    loanAmountPaise: rupeesToPaise(Number(loanRupees) || 0),
    annualInterestPct: Number(interestPct) || 0,
    tenureYears: Number(tenureYears) || 1,
  });

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <Card className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-ink">Stamp Duty &amp; Registration (Gujarat)</h3>
          <p className="text-xs text-ink-muted">
            Rates from platform settings: {stampDutyPct}% stamp duty + {registrationFeePct}% registration fee on higher of agreement or jantri value.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-ink">Agreement Value (₹)</label>
            <input
              type="number"
              value={agreementRupees}
              onChange={(e) => setAgreementRupees(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink">Jantri Value (₹, entered by user)</label>
            <input
              type="number"
              value={jantriRupees}
              onChange={(e) => setJantriRupees(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={isSoleFemaleBuyer}
              onChange={(e) => setIsSoleFemaleBuyer(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Sole female buyer (registration fee waived)
          </label>
        </div>

        <div className="rounded-lg bg-muted/60 p-3 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-secondary">
              Taxable Value {stamp.usedJantri ? "(Jantri)" : "(Agreement)"}
            </span>
            <span className="font-medium text-ink">{formatInrFromPaise(stamp.taxableValuePaise)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-secondary">Stamp Duty ({stampDutyPct}%)</span>
            <span className="font-medium text-ink">{formatInrFromPaise(stamp.stampDutyPaise)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-secondary">
              Registration Fee {stamp.registrationWaived ? "(Waived)" : `(${registrationFeePct}%)`}
            </span>
            <span className="font-medium text-ink">{formatInrFromPaise(stamp.registrationFeePaise)}</span>
          </div>
          <div className="border-t border-line pt-1.5 flex justify-between font-bold text-ink">
            <span>Estimated Total</span>
            <span>{formatInrFromPaise(stamp.totalPaise)}</span>
          </div>
        </div>

        <p className="text-[11px] text-warn bg-warn-soft border border-warn/25 rounded-lg px-2.5 py-1.5">
          Indicative only. Please verify exact duty and jantri rates on the official Gujarat GARVI portal or with the sub-registrar.
        </p>
      </Card>

      <Card className="space-y-4">
        <div>
          <h3 className="text-base font-bold text-ink">Home Loan EMI Calculator</h3>
          <p className="text-xs text-ink-muted">
            Indicative monthly instalment estimate for residential purchase loans.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-ink">Loan Amount (₹)</label>
            <input
              type="number"
              value={loanRupees}
              onChange={(e) => setLoanRupees(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink">Interest Rate (% p.a.)</label>
              <input
                type="number"
                step="0.05"
                value={interestPct}
                onChange={(e) => setInterestPct(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink">Tenure (Years)</label>
              <input
                type="number"
                value={tenureYears}
                onChange={(e) => setTenureYears(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2 text-sm tap-target"
              />
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-muted/60 p-3 space-y-1.5 text-sm">
          <div className="flex justify-between font-bold text-primary">
            <span>Monthly EMI</span>
            <span>{formatInrFromPaise(emi.monthlyEmiPaise)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-secondary">Total Interest</span>
            <span className="font-medium text-ink">{formatInrFromPaise(emi.totalInterestPaise)}</span>
          </div>
          <div className="border-t border-line pt-1.5 flex justify-between">
            <span className="text-ink-secondary">Total Payable</span>
            <span className="font-medium text-ink">{formatInrFromPaise(emi.totalPayablePaise)}</span>
          </div>
        </div>

        <p className="text-[11px] text-ink-muted">
          Indicative estimate only. Actual EMI depends on lender terms, processing fees, and floating rate changes.
        </p>
      </Card>
    </div>
  );
}
