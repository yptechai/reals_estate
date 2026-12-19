import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";

export async function GET() {
  const store = getDemoStore();
  return NextResponse.json({
    logs: store.auditLogs.slice(0, 100),
    total: store.auditLogs.length,
  });
}
