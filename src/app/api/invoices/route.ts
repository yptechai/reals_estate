import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";

export async function GET() {
  const store = getDemoStore();
  return NextResponse.json({
    invoices: store.invoices,
    commissionSettings: store.commissionSettings,
  });
}
