import { NextResponse } from "next/server";
import { verificationActionSchema } from "@/modules/admin/validation";
import { evaluateVerificationChecklist } from "@/modules/verification/checklist";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const parsed = verificationActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid verification action." },
        { status: 400 }
      );
    }

    const store = getDemoStore();
    const session = await getSessionUser();
    const actorId = session?.id ?? "admin";
    const listing = store.listings.find((l) => l.id === id);
    if (!listing) {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }

    const { action, comment, checks, reraCheckedAt } = parsed.data;
    const now = new Date().toISOString();
    const before = { status: listing.status, verified: listing.verified, reviewComment: listing.reviewComment };

    const requiredItems = store.appSettings.verification_checklist_items;
    const evaluation = evaluateVerificationChecklist(requiredItems, checks);

    listing.checks = checks.map((c) => ({
      item: c.item,
      passed: c.passed,
      checkedBy: actorId,
      checkedAt: now,
      comment: c.comment ?? "",
    }));

    if (reraCheckedAt && listing.reraNo) {
      listing.reraCheckedAt = reraCheckedAt;
      listing.reraCheckedBy = actorId;
    }

    if (action === "APPROVE") {
      // Verified badge ONLY enabled if ALL checklist items are ticked!
      if (!evaluation.allPassed) {
        return NextResponse.json(
          {
            error: `Cannot approve & verify: ${evaluation.missingItems.length} checklist item(s) not passed.`,
            missingItems: evaluation.missingItems,
          },
          { status: 400 }
        );
      }
      listing.status = "PUBLISHED";
      listing.verified = true;
      listing.verifiedAt = now;
      listing.expiresAt = new Date(
        Date.now() + store.appSettings.listing_expiry_days * 24 * 60 * 60 * 1000
      ).toISOString();
      listing.reviewComment = comment || "All checklist items passed.";
    } else if (action === "REQUEST_CHANGES") {
      if (!comment) {
        return NextResponse.json(
          { error: "A comment is required when requesting changes." },
          { status: 400 }
        );
      }
      listing.status = "NEEDS_CHANGES";
      listing.verified = false;
      listing.verifiedAt = null;
      listing.reviewComment = comment;
    } else if (action === "REJECT") {
      if (!comment) {
        return NextResponse.json(
          { error: "A reason is required when rejecting a listing." },
          { status: 400 }
        );
      }
      listing.status = "REJECTED";
      listing.verified = false;
      listing.verifiedAt = null;
      listing.reviewComment = comment;
    }

    listing.updatedAt = now;

    appendAuditLog({
      actorId,
      actorRole: session?.role ?? "ADMIN",
      action: `LISTING_${action}`,
      entity: "listings",
      entityId: listing.id,
      before,
      after: {
        status: listing.status,
        verified: listing.verified,
        reviewComment: listing.reviewComment,
        passedCount: evaluation.passedCount,
        totalCount: evaluation.totalCount,
      },
    });

    return NextResponse.json({ ok: true, listing, evaluation });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Verification action failed." },
      { status: 500 }
    );
  }
}
