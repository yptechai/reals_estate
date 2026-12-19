import { NextResponse } from "next/server";
import { sellerOnboardingSchema } from "@/modules/listings/validation";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

export async function GET() {
  const store = getDemoStore();
  const session = await getSessionUser();
  const targetUserId = session?.id ?? "seller_owner";
  const seller =
    store.sellers.find((s) => s.userId === targetUserId || (session && s.phone === session.phone)) ??
    store.sellers[0];

  return NextResponse.json({ seller, allSellersCount: store.sellers.length });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = sellerOnboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid onboarding data." },
        { status: 400 }
      );
    }

    const store = getDemoStore();
    const session = await getSessionUser();
    const userId = session?.id ?? "seller_owner";
    const phone = session?.phone ?? "+919000000005";
    const data = parsed.data;
    const now = new Date().toISOString();

    const safeFileName = data.kycDocFileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const kycDocPath = `private://kyc-docs/${userId}/${Date.now()}-${safeFileName}`;

    let existing = store.sellers.find((s) => s.userId === userId || s.phone === phone);
    const before = existing ? { ...existing } : null;

    if (existing) {
      existing.name = data.name;
      existing.email = data.email;
      existing.city = data.city;
      existing.subtype = data.subtype;
      existing.companyName = data.companyName ?? null;
      existing.reraProjectNo = data.reraProjectNo ?? null;
      existing.reraAgentNo = data.reraAgentNo ?? null;
      existing.kycDocType = data.kycDocType;
      existing.kycDocPath = kycDocPath;
      existing.kycStatus = "PENDING_KYC";
      existing.kycNotes = data.kycNotes ?? "Submitted for admin KYC verification.";
      existing.updatedAt = now;
    } else {
      existing = {
        userId,
        phone,
        name: data.name,
        email: data.email,
        city: data.city,
        subtype: data.subtype,
        companyName: data.companyName ?? null,
        reraProjectNo: data.reraProjectNo ?? null,
        reraAgentNo: data.reraAgentNo ?? null,
        kycDocType: data.kycDocType,
        kycDocPath,
        kycStatus: "PENDING_KYC",
        kycNotes: data.kycNotes ?? "Submitted for admin KYC verification.",
        reviewedBy: null,
        reviewedAt: null,
        updatedAt: now,
      };
      store.sellers.unshift(existing);
    }

    appendAuditLog({
      actorId: userId,
      actorRole: session?.role ?? "SELLER",
      action: "SELLER_KYC_SUBMITTED",
      entity: "seller_profiles",
      entityId: existing.userId,
      before,
      after: { kycStatus: existing.kycStatus, subtype: existing.subtype, kycDocType: existing.kycDocType },
    });

    return NextResponse.json({ ok: true, seller: existing });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Onboarding failed." },
      { status: 500 }
    );
  }
}
