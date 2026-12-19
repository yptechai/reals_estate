import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendAuditLog,
  assignNextAgentRoundRobin,
  getDemoStore,
} from "@/shared/store/demo-store";
import { getSessionUser } from "@/shared/auth/session";
import { buildWhatsAppReminderUrl } from "@/modules/visits/whatsapp";

const bookVisitSchema = z.object({
  listingId: z.string().trim().min(1),
  buyerName: z.string().trim().min(2).max(120),
  buyerPhone: z.string().trim().min(10).max(20),
  buyerEmail: z.string().trim().email().optional().or(z.literal("")),
  preferredDate: z.string().trim().min(8),
  slotTime: z.string().trim().min(3),
  acceptBuyerTerms: z.boolean().refine((v) => v === true, {
    message: "You must accept the buyer brokerage terms to book a site visit.",
  }),
  otpReverified: z.boolean().default(true),
});

export async function GET() {
  const store = getDemoStore();
  return NextResponse.json({
    visitSlots: store.appSettings.visit_slots,
    activeBuyerTemplate:
      store.agreementTemplates.find((t) => t.type === "BUYER" && t.isActive) ?? null,
    // Public-safe buyer visits view (no seller phone exposed!)
    visits: store.visits.map((v) => ({
      id: v.id,
      listingId: v.listingId,
      listingTitle: v.listingTitle,
      agentName: v.agentName,
      slotStart: v.slotStart,
      status: v.status,
      outcome: v.outcome,
      interestLevel: v.interestLevel,
    })),
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = bookVisitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid visit request." },
      { status: 400 }
    );
  }

  const store = getDemoStore();
  const session = await getSessionUser();
  const data = parsed.data;
  const listing = store.listings.find((l) => l.id === data.listingId);
  if (!listing) {
    return NextResponse.json({ error: "Listing not found." }, { status: 404 });
  }
  const seller = store.sellers.find((s) => s.userId === listing.sellerId);
  const agent = assignNextAgentRoundRobin();
  const activeTpl = store.agreementTemplates.find((t) => t.type === "BUYER" && t.isActive);
  const now = new Date().toISOString();

  const buyerId = session?.id ?? `buyer-${Date.now()}`;
  const lead = {
    id: `lead-${Date.now()}`,
    buyerId,
    buyerName: data.buyerName,
    buyerPhone: data.buyerPhone,
    buyerEmail: data.buyerEmail || "",
    listingId: listing.id,
    listingTitle: listing.title,
    microMarketSlug: listing.microMarketSlug,
    assignedAgentId: agent.id,
    assignedAgentName: agent.name,
    source: "WEBSITE",
    status: "VISIT_REQUESTED",
    createdAt: now,
  };
  store.leads.unshift(lead);

  const slotIso = new Date(`${data.preferredDate}T${data.slotTime}:00+05:30`).toISOString();
  const visit = {
    id: `visit-${Date.now()}`,
    leadId: lead.id,
    listingId: listing.id,
    listingTitle: listing.title,
    buyerName: data.buyerName,
    buyerPhone: data.buyerPhone,
    sellerName: seller?.name ?? "Seller",
    sellerPhone: seller?.phone ?? "",
    agentId: agent.id,
    agentName: agent.name,
    slotStart: Number.isNaN(new Date(slotIso).getTime()) ? now : slotIso,
    status: "REQUESTED" as const,
    outcome: null,
    interestLevel: null,
    notes: "Booked via PropertyQ web app.",
    createdAt: now,
  };
  store.visits.unshift(visit);

  // Record versioned buyer brokerage agreement acceptance
  const agreement = {
    id: `agr-${Date.now()}`,
    partyUserId: buyerId,
    partyType: "BUYER" as const,
    templateVersion: activeTpl?.version ?? "v1.0-placeholder",
    acceptedAt: now,
    ip: request.headers.get("x-forwarded-for") ?? "127.0.0.1",
    userAgent: request.headers.get("user-agent") ?? "unknown",
    otpVerified: data.otpReverified,
    listingId: listing.id,
    leadId: lead.id,
  };
  store.agreements.unshift(agreement);

  // Create initial INTERESTED deal for pipeline tracking
  const deal = {
    id: `deal-${Date.now()}`,
    leadId: lead.id,
    listingId: listing.id,
    listingTitle: listing.title,
    microMarketSlug: listing.microMarketSlug,
    buyerName: data.buyerName,
    sellerName: seller?.name ?? "Seller",
    agentId: agent.id,
    agentName: agent.name,
    stage: "INTERESTED" as const,
    agreedPricePaise: null,
    agreedPriceApprovedBy: null,
    agreedPriceApprovedAt: null,
    lostReason: null,
    createdAt: now,
    closedAt: null,
    updatedAt: now,
  };
  store.deals.unshift(deal);
  store.dealEvents.unshift({
    id: `de-${Date.now()}`,
    dealId: deal.id,
    fromStage: null,
    toStage: "INTERESTED",
    note: "Site visit requested & buyer brokerage terms accepted.",
    proofPath: null,
    createdBy: buyerId,
    createdAt: now,
  });

  appendAuditLog({
    actorId: buyerId,
    actorRole: session?.role ?? "BUYER",
    action: "VISIT_BOOKED_AND_TERMS_ACCEPTED",
    entity: "visits",
    entityId: visit.id,
    before: null,
    after: {
      assignedAgentId: agent.id,
      templateVersion: agreement.templateVersion,
      listingId: listing.id,
    },
  });

  return NextResponse.json(
    {
      ok: true,
      visit: {
        id: visit.id,
        listingTitle: visit.listingTitle,
        agentName: visit.agentName,
        slotStart: visit.slotStart,
        status: visit.status,
      },
      agentWhatsAppUrl: buildWhatsAppReminderUrl(
        agent.phone,
        `PropertyQ Visit Request: ${listing.title} on ${data.preferredDate} at ${data.slotTime}.`
      ),
    },
    { status: 201 }
  );
}
