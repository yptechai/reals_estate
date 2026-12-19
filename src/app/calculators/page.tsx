import type { Metadata } from "next";
import { getDemoStore } from "@/shared/store/demo-store";
import { CalculatorsWidget } from "@/modules/search/components/calculators-widget";

export const metadata: Metadata = {
  title: "Gujarat Stamp Duty & Home Loan EMI Calculators | PropertyQ Surat",
  description:
    "Indicative Gujarat stamp duty, registration fee (sole female buyer waiver), and home loan EMI calculators using configurable platform rates.",
};

export default function CalculatorsPage() {
  const store = getDemoStore();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-ink">Stamp Duty &amp; EMI Calculators</h1>
      <p className="mt-1 text-sm text-ink-secondary">
        Indicative calculations for residential property purchases in Surat, Gujarat. Rates are loaded from Admin Settings.
      </p>

      <div className="mt-6">
        <CalculatorsWidget
          stampDutyPct={store.appSettings.stamp_duty_pct}
          registrationFeePct={store.appSettings.registration_fee_pct}
        />
      </div>
    </div>
  );
}
