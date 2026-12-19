import { NextResponse } from "next/server";
import { getSessionUser } from "@/shared/auth/session";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";

/**
 * DPDP Act 2023 — Account Deletion / Anonymisation endpoint.
 * Anonymises personal identifiers while preserving invoices and audit_log
 * required for statutory accounting and compliance.
 */
export async function POST() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Authentication required to request deletion." },
      { status: 401 }
    );
  }

  const store = getDemoStore();
  const now = new Date().toISOString();
  const seller = store.sellers.find((s) => s.userId === session.id || s.phone === session.phone);
  if (seller) {
    seller.name = "ANONYMISED USER";
    seller.email = `deleted-${seller.userId}@anonymised.invalid`;
    seller.phone = "DELETED";
    seller.kycDocPath = null;
    seller.kycNotes = "Anonymised per DPDP deletion request.";
    seller.updatedAt = now;
  }

  store.shortlists = store.shortlists.filter((s) => s.userId !== session.id);
  store.savedSearches = store.savedSearches.filter((s) => s.userId !== session.id);

  appendAuditLog({
    actorId: session.id,
    actorRole: session.role,
    action: "DPDP_DATA_ANONYMISED",
    entity: "users",
    entityId: session.id,
    before: null,
    after: { anonymisedAt: now, invoicesRetained: true, auditLogsRetained: true },
  });

  return NextResponse.json({
    ok: true,
    anonymisedAt: now,
    retained: ["invoices", "audit_log"],
  });
}
