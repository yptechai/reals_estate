import { NextResponse } from "next/server";
import { z } from "zod";
import { getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";
import { toPublicListing } from "@/modules/search/projector";

const toggleSchema = z.object({
  listingId: z.string().trim().min(1),
});

export async function GET() {
  const store = getDemoStore();
  const session = await getSessionUser();
  const userId = session?.id ?? "buyer_demo";
  const ids = store.shortlists.filter((s) => s.userId === userId).map((s) => s.listingId);
  const listings = store.listings
    .filter((l) => ids.includes(l.id))
    .map(toPublicListing);

  return NextResponse.json({ ids, listings });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid listingId." }, { status: 400 });
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const userId = session?.id ?? "buyer_demo";
  const idx = store.shortlists.findIndex(
    (s) => s.userId === userId && s.listingId === parsed.data.listingId
  );

  let shortlisted = false;
  if (idx >= 0) {
    store.shortlists.splice(idx, 1);
    shortlisted = false;
  } else {
    store.shortlists.push({
      userId,
      listingId: parsed.data.listingId,
      createdAt: new Date().toISOString(),
    });
    shortlisted = true;
  }

  return NextResponse.json({
    ok: true,
    shortlisted,
    ids: store.shortlists.filter((s) => s.userId === userId).map((s) => s.listingId),
  });
}
