import { NextResponse } from "next/server";
import { z } from "zod";
import { getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

const callLogSchema = z.object({
  leadId: z.string().trim().min(1),
  direction: z.enum(["INBOUND", "OUTBOUND"]),
  summary: z.string().trim().min(3).max(500),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = callLogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid call log." },
      { status: 400 }
    );
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const record = {
    id: `cl-${Date.now()}`,
    leadId: parsed.data.leadId,
    agentId: session?.id ?? "agent_1",
    direction: parsed.data.direction,
    summary: parsed.data.summary,
    createdAt: new Date().toISOString(),
  };
  store.callLogs.unshift(record);
  return NextResponse.json({ ok: true, callLog: record }, { status: 201 });
}
