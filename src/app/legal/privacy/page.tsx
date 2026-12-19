import { Card } from "@/shared/components/ui/card";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-ink">Privacy Notice (DPDP Act, 2023)</h1>
      <Card className="mt-6 space-y-3 text-sm text-ink-secondary leading-relaxed">
        <p className="rounded-lg border border-warn/30 bg-warn-soft px-3 py-2 text-warn font-medium">
          PLACEHOLDER: replace with lawyer-approved privacy notice before launch.
        </p>
        <p>
          PropertyQ collects only the personal data needed to operate the marketplace (mobile number, optional email, name, and seller KYC documents where applicable).
        </p>
        <p>
          Full Aadhaar numbers and payment card data are never collected or stored. Identity and property documents are kept in private storage with expiring signed URLs.
        </p>
        <p>
          You may view, export, or request deletion of your personal data. Account deletion anonymises personal details while retaining invoices and audit logs required for accounting and compliance.
        </p>
      </Card>
    </div>
  );
}
