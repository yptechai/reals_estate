import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";

export async function GET() {
  const store = getDemoStore();
  return NextResponse.json({
    stampDutyPct: store.appSettings.stamp_duty_pct,
    registrationFeePct: store.appSettings.registration_fee_pct,
  });
}
