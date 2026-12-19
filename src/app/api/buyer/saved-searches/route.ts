import { NextResponse } from "next/server";
import { z } from "zod";
import { getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

const createSavedSearchSchema = z.object({
  name: z.string().trim().min(2).max(100),
  alertEmail: z.string().trim().email("Enter a valid alert email."),
  filters: z.record(z.unknown()),
});

export async function GET() {
  const store = getDemoStore();
  const session = await getSessionUser();
  const userId = session?.id ?? "buyer_demo";
  return NextResponse.json({
    savedSearches: store.savedSearches.filter((s) => s.userId === userId),
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = createSavedSearchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid saved search." },
      { status: 400 }
    );
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const userId = session?.id ?? "buyer_demo";
  const record = {
    id: `ss-${Date.now()}`,
    userId,
    name: parsed.data.name,
    filters: parsed.data.filters,
    alertEmail: parsed.data.alertEmail,
    active: true,
    lastAlertedAt: null,
    createdAt: new Date().toISOString(),
  };
  store.savedSearches.unshift(record);

  return NextResponse.json({ ok: true, savedSearch: record }, { status: 201 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const store = getDemoStore();
  const session = await getSessionUser();
  const userId = session?.id ?? "buyer_demo";

  const idx = store.savedSearches.findIndex((s) => s.id === id && s.userId === userId);
  if (idx >= 0) store.savedSearches.splice(idx, 1);

  return NextResponse.json({ ok: true });
}
