import { NextResponse } from "next/server";
import { z } from "zod";
import { validateDealTransition } from "@/modules/deals/state-machine";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";
import { rupeesToPaise } from "@/shared/utils/money";

const stageSchema = z.object({
  toStage: z.enum([
    "INTERESTED",
    "VISITED",
    "NEGOTIATION",
    "TOKEN_PAID",
    "AGREEMENT_TO_SALE",
    "REGISTERED",
    "CLOSED_LOST",
  ]),
  note: z.string().trim().min(2),
  proofFileName: z.string().trim().optional().nullable(),
  lostReason: z.string().trim().optional().nullable(),
  agreedPriceRupees: z.number().positive().optional().nullable(),
  isAdminOverride: z.boolean().default(false),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await request.json();
  const parsed = stageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid stage update." },
      { status: 400 }
    );
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const deal = store.deals.find((d) => d.id === id);
  if (!deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  const data = parsed.data;
  const proofPath = data.proofFileName
    ? `private://deal-proofs/${deal.id}/${Date.now()}-${data.proofFileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`
    : null;

  const check = validateDealTransition({
    fromStage: deal.stage,
    toStage: data.toStage,
    note: data.note,
    proofPath,
    lostReason: data.lostReason,
    isAdminOverride: data.isAdminOverride,
  });

  if (!check.allowed) {
    return NextResponse.json({ error: check.reason }, { status: 400 });
  }

  const before = { stage: deal.stage, agreedPricePaise: deal.agreedPricePaise };
  const now = new Date().toISOString();

  store.dealEvents.unshift({
    id: `de-${Date.now()}`,
    dealId: deal.id,
    fromStage: deal.stage,
    toStage: data.toStage,
    note: data.note,
    proofPath,
    createdBy: session?.id ?? deal.agentId,
    createdAt: now,
  });

  deal.stage = data.toStage;
  deal.updatedAt = now;
  if (data.agreedPriceRupees) {
    deal.agreedPricePaise = rupeesToPaise(data.agreedPriceRupees);
  }
  if (data.toStage === "CLOSED_LOST") {
    deal.lostReason = data.lostReason ?? data.note;
    deal.closedAt = now;
  }
  if (data.toStage === "REGISTERED") {
    deal.closedAt = now;
  }

  appendAuditLog({
    actorId: session?.id ?? deal.agentId,
    actorRole: session?.role ?? "AGENT",
    action: "DEAL_STAGE_CHANGED",
    entity: "deals",
    entityId: deal.id,
    before,
    after: { stage: deal.stage, proofPath, agreedPricePaise: deal.agreedPricePaise },
  });

  return NextResponse.json({ ok: true, deal });
}
