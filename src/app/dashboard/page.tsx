import Link from "next/link";
import {
  ShieldCheck,
  Building2,
  Settings,
  FileText,
  History,
  PlusCircle,
  UserCheck,
  KanbanSquare,
  ReceiptIndianRupee,
  BarChart3,
  Search,
  Calculator,
} from "lucide-react";
import { getSessionUser } from "@/shared/auth/session";
import { Card } from "@/shared/components/ui/card";
import { Badge } from "@/shared/components/ui/badge";

export default async function DashboardPage() {
  const session = await getSessionUser();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge tone="primary" className="mb-2">
            PHASE 3 ACTIVE
          </Badge>
          <h1 className="text-2xl font-bold text-ink">PropertyQ Workspace</h1>
          <p className="text-sm text-ink-secondary">
            {session
              ? `Signed in as ${session.name} (${session.role})`
              : "Demo preview mode — all modules are interactive."}
          </p>
        </div>
        {!session && (
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white min-h-[44px]"
          >
            Sign in with Phone OTP
          </Link>
        )}
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <Search className="h-5 w-5 text-accent" aria-hidden="true" />
            Buyer Discovery &amp; Visits
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/search" className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white min-h-[44px]">
              Search Homes
            </Link>
            <Link href="/micro-markets" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              Micro-markets
            </Link>
            <Link href="/calculators" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Calculators
            </Link>
            <Link href="/shortlist" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              Shortlist
            </Link>
            <Link href="/visits/book" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              Book Visit
            </Link>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <KanbanSquare className="h-5 w-5 text-primary" aria-hidden="true" />
            Agent CRM &amp; Pipeline
          </h2>
          <p className="text-sm text-ink-secondary">
            Manage assigned visits, log calls, click-to-WhatsApp reminders, and move deals forward with proofs.
          </p>
          <Link
            href="/agent"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white min-h-[44px]"
          >
            Open Agent CRM
          </Link>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <Building2 className="h-5 w-5 text-accent" aria-hidden="true" />
            Seller Portal
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/seller" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white min-h-[44px]">
              Seller Dashboard
            </Link>
            <Link href="/seller/onboarding" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              KYC Onboarding
            </Link>
            <Link href="/seller/listings/new" className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white min-h-[44px]">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              New Listing
            </Link>
          </div>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-lg font-bold text-ink flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            Admin Operations
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/verification" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white min-h-[44px]">
              Verification Queue
            </Link>
            <Link href="/admin/invoices" className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white min-h-[44px]">
              <ReceiptIndianRupee className="h-4 w-4" aria-hidden="true" />
              Invoices
            </Link>
            <Link href="/admin/kpis" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
              KPIs
            </Link>
            <Link href="/admin/settings" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              <Settings className="h-4 w-4" aria-hidden="true" />
              Settings
            </Link>
            <Link href="/admin/templates" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              <FileText className="h-4 w-4" aria-hidden="true" />
              Templates
            </Link>
            <Link href="/admin/audit-log" className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink min-h-[44px]">
              <History className="h-4 w-4" aria-hidden="true" />
              Audit Log
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
