import { Card } from "@/shared/components/ui/card";

export default function BrokerageTermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-ink">Brokerage Terms</h1>
      <Card className="mt-6 space-y-3 text-sm text-ink-secondary leading-relaxed">
        <p className="rounded-lg border border-warn/30 bg-warn-soft px-3 py-2 text-warn font-medium">
          PLACEHOLDER: replace with lawyer-approved terms.
        </p>
        <p>
          Commission rates are configured in admin settings and are not hardcoded in this page. Both buyer and seller brokerage terms are versioned and require OTP re-verification on acceptance.
        </p>
        <p>
          No legal validity claim is made for this placeholder template.
        </p>
      </Card>
    </div>
  );
}
