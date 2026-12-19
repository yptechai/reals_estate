import { Card } from "@/shared/components/ui/card";

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-ink">Terms of Use</h1>
      <Card className="mt-6 space-y-3 text-sm text-ink-secondary leading-relaxed">
        <p className="rounded-lg border border-warn/30 bg-warn-soft px-3 py-2 text-warn font-medium">
          PLACEHOLDER: replace with lawyer-approved terms of use before launch.
        </p>
        <p>
          PropertyQ is a residential property SALE-only marketplace for Surat, Gujarat. Demo listings displayed in this MVP are sample data only and do not represent live inventory.
        </p>
      </Card>
    </div>
  );
}
