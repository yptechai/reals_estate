import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";

export async function GET() {
  const store = getDemoStore();

  // Queue sorted oldest first (FIFO) per spec Flow C
  const queue = store.listings
    .filter((l) => l.status === "PENDING_VERIFICATION" || l.status === "NEEDS_CHANGES")
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const recentlyReviewed = store.listings
    .filter((l) => l.status === "PUBLISHED" || l.status === "REJECTED")
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 15);

  return NextResponse.json({
    checklistItems: store.appSettings.verification_checklist_items,
    queue,
    recentlyReviewed,
    sellers: store.sellers,
  });
}
