import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateDealCommissions } from "@/modules/invoices/commission";
import { appendAuditLog, getDemoStore } from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";
import { rupeesToPaise } from "@/shared/utils/money";

const generateInvoicesSchema = z.object({
  agreedPriceRupees: z.number().positive().optional(),
  approveAgreedPrice: z.boolean().default(true),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const parsed = generateInvoicesSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid invoice request." }, { status: 400 });
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const actorId = session?.id ?? "admin";
  const deal = store.deals.find((d) => d.id === id);
  if (!deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  if (deal.stage !== "REGISTERED") {
    return NextResponse.json(
      { error: "Invoices can only be generated when deal stage is REGISTERED." },
      { status: 400 }
    );
  }

  if (parsed.data.agreedPriceRupees) {
    deal.agreedPricePaise = rupeesToPaise(parsed.data.agreedPriceRupees);
  }
  if (!deal.agreedPricePaise) {
    return NextResponse.json(
      { error: "Agreed sale price must be entered before invoice generation." },
      { status: 400 }
    );
  }

  // Strictly block invoice generation if rates or GSTIN are missing in settings!
  const calc = calculateDealCommissions(deal.agreedPricePaise, store.commissionSettings);
  if (!calc.ok || !calc.seller || !calc.buyer) {
    return NextResponse.json({ error: calc.error }, { status: 400 });
  }

  const existing = store.invoices.filter((inv) => inv.dealId === deal.id);
  if (existing.length >= 2) {
    return NextResponse.json({ ok: true, invoices: existing, alreadyGenerated: true });
  }

  const now = new Date().toISOString();
  deal.agreedPriceApprovedBy = actorId;
  deal.agreedPriceApprovedAt = now;

  const seq = store.invoices.length + 1;
  const year = new Date().getFullYear();

  const sellerInvoice = {
    id: `inv-${Date.now()}-s`,
    dealId: deal.id,
    listingTitle: deal.listingTitle,
    partyType: "SELLER" as const,
    partyName: deal.sellerName,
    agreedPricePaise: deal.agreedPricePaise,
    ratePct: calc.seller.ratePct,
    baseAmountPaise: calc.seller.baseAmountPaise,
    gstPct: calc.seller.gstPct,
    gstAmountPaise: calc.seller.gstAmountPaise,
    totalPaise: calc.seller.totalPaise,
    sacCode: calc.seller.sacCode,
    placeOfSupply: "Gujarat (24)",
    number: `PQ-${year}-${String(seq).padStart(4, "0")}-S`,
    status: "ISSUED" as const,
    paidAt: null,
    paymentMode: null,
    paymentRef: null,
    createdAt: now,
  };

  const buyerInvoice = {
    id: `inv-${Date.now()}-b`,
    dealId: deal.id,
    listingTitle: deal.listingTitle,
    partyType: "BUYER" as const,
    partyName: deal.buyerName,
    agreedPricePaise: deal.agreedPricePaise,
    ratePct: calc.buyer.ratePct,
    baseAmountPaise: calc.buyer.baseAmountPaise,
    gstPct: calc.buyer.gstPct,
    gstAmountPaise: calc.buyer.gstAmountPaise,
    totalPaise: calc.buyer.totalPaise,
    sacCode: calc.buyer.sacCode,
    placeOfSupply: "Gujarat (24)",
    number: `PQ-${year}-${String(seq + 1).padStart(4, "0")}-B`,
    status: "ISSUED" as const,
    paidAt: null,
    paymentMode: null,
    paymentRef: null,
    createdAt: now,
  };

  store.invoices.unshift(buyerInvoice, sellerInvoice);

  appendAuditLog({
    actorId,
    actorRole: session?.role ?? "ADMIN",
    action: "GST_INVOICES_GENERATED",
    entity: "invoices",
    entityId: deal.id,
    before: null,
    after: {
      sellerInvoice: sellerInvoice.number,
      buyerInvoice: buyerInvoice.number,
      agreedPricePaise: deal.agreedPricePaise,
    },
  });

  return NextResponse.json(
    { ok: true, invoices: [sellerInvoice, buyerInvoice] },
    { status: 201 }
  );
}
