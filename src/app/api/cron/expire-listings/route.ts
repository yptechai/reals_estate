import { NextResponse } from "next/server";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getEnv } from "@/shared/config/env";

/**
 * Scheduled job: auto-expires PUBLISHED listings past `expiresAt` (default 90 days)
 * unless reconfirmed by the seller. Secured by Bearer CRON_SECRET in production.
 */
export async function POST(request: Request) {
  const { cronSecret } = getEnv();
  if (cronSecret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized cron invocation." }, { status: 401 });
    }
  }

  const store = getDemoStore();
  const nowMs = Date.now();
  const expiredIds: string[] = [];

  for (const listing of store.listings) {
    if (
      listing.status === "PUBLISHED" &&
      listing.expiresAt &&
      new Date(listing.expiresAt).getTime() <= nowMs
    ) {
      listing.status = "EXPIRED";
      listing.updatedAt = new Date().toISOString();
      expiredIds.push(listing.id);
    }
  }

  if (expiredIds.length > 0) {
    appendAuditLog({
      actorId: "cron",
      actorRole: "SYSTEM",
      action: "LISTINGS_AUTO_EXPIRED",
      entity: "listings",
      entityId: expiredIds.join(","),
      before: null,
      after: { count: expiredIds.length, expiredIds },
    });
  }

  return NextResponse.json({ ok: true, expiredCount: expiredIds.length, expiredIds });
}
