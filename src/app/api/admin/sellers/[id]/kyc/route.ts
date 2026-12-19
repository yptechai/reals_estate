import { NextResponse } from "next/server";
import { z } from "zod";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

const kycDecisionSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  notes: z.string().trim().max(400).optional().default(""),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await request.json();
  const parsed = kycDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid KYC decision." },
      { status: 400 }
    );
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const seller = store.sellers.find((s) => s.userId === id);
  if (!seller) {
    return NextResponse.json({ error: "Seller not found." }, { status: 404 });
  }

  const before = { kycStatus: seller.kycStatus, kycNotes: seller.kycNotes };
  seller.kycStatus = parsed.data.status;
  seller.kycNotes = parsed.data.notes || `Marked ${parsed.data.status} by admin.`;
  seller.reviewedBy = session?.id ?? "admin";
  seller.reviewedAt = new Date().toISOString();
  seller.updatedAt = seller.reviewedAt;

  appendAuditLog({
    actorId: session?.id ?? "admin",
    actorRole: session?.role ?? "ADMIN",
    action: `SELLER_KYC_${parsed.data.status}`,
    entity: "seller_profiles",
    entityId: seller.userId,
    before,
    after: { kycStatus: seller.kycStatus, kycNotes: seller.kycNotes },
  });

  return NextResponse.json({ ok: true, seller });
}
