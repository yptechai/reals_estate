import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";
import { toPublicListing } from "@/modules/search/projector";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = getDemoStore();
  const raw = store.listings.find(
    (l) => l.id === id && (l.status === "PUBLISHED" || l.status === "UNDER_OFFER")
  );
  if (!raw) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }

  const microMarket = store.microMarkets.find((m) => m.slug === raw.microMarketSlug) ?? null;

  return NextResponse.json({
    listing: toPublicListing(raw),
    microMarket,
    calculatorConfig: {
      stampDutyPct: store.appSettings.stamp_duty_pct,
      registrationFeePct: store.appSettings.registration_fee_pct,
    },
  });
}
