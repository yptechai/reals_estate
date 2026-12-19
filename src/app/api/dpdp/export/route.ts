import { NextResponse } from "next/server";
import { getSessionUser } from "@/shared/auth/session";
import { getDemoStore } from "@/shared/store/demo-store";

/**
 * DPDP Act 2023 — Data Export endpoint.
 * Returns the authenticated user's profile, consents, agreements, shortlists,
 * and saved searches as a downloadable JSON payload.
 */
export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required to export personal data." },
      { status: 401 }
    );
  }

  const store = getDemoStore();
  const payload = {
    exportedAt: new Date().toISOString(),
    user: {
      id: session.id,
      phone: session.phone,
      name: session.name,
      role: session.role,
    },
    sellerProfile:
      store.sellers.find((s) => s.userId === session.id || s.phone === session.phone) ?? null,
    agreements: store.agreements.filter((a) => a.partyUserId === session.id),
    shortlists: store.shortlists.filter((s) => s.userId === session.id),
    savedSearches: store.savedSearches.filter((s) => s.userId === session.id),
    note: "Invoices and audit logs are retained separately as required for accounting and compliance.",
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="propertyq-data-export.json"`,
      "Cache-Control": "no-store",
    },
  });
}
