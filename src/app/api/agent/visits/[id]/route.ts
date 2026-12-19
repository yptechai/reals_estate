import { NextResponse } from "next/server";
import { z } from "zod";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";

const updateVisitSchema = z.object({
  status: z.enum(["REQUESTED", "CONFIRMED", "COMPLETED", "NO_SHOW", "CANCELLED"]),
  outcome: z.string().trim().max(200).optional().nullable(),
  interestLevel: z.number().int().min(1).max(5).optional().nullable(),
  notes: z.string().trim().max(600).optional().nullable(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateVisitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid visit update." },
      { status: 400 }
    );
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const visit = store.visits.find((v) => v.id === id);
  if (!visit) {
    return NextResponse.json({ error: "Visit not found." }, { status: 404 });
  }

  const before = { status: visit.status, interestLevel: visit.interestLevel };
  visit.status = parsed.data.status;
  visit.outcome = parsed.data.outcome ?? visit.outcome;
  visit.interestLevel = parsed.data.interestLevel ?? visit.interestLevel;
  visit.notes = parsed.data.notes ?? visit.notes;

  appendAuditLog({
    actorId: session?.id ?? visit.agentId,
    actorRole: session?.role ?? "AGENT",
    action: "VISIT_UPDATED",
    entity: "visits",
    entityId: visit.id,
    before,
    after: { status: visit.status, outcome: visit.outcome, interestLevel: visit.interestLevel },
  });

  return NextResponse.json({ ok: true, visit });
}
