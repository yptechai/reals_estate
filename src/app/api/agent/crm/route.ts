import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";
import { buildWhatsAppReminderUrl } from "@/modules/visits/whatsapp";

export async function GET() {
  const store = getDemoStore();

  const visits = store.visits.map((v) => ({
    ...v,
    buyerWhatsAppUrl: buildWhatsAppReminderUrl(
      v.buyerPhone,
      `Hi ${v.buyerName}, reminder for your PropertyQ site visit for "${v.listingTitle}". Our agent ${v.agentName} will meet you there.`
    ),
    sellerWhatsAppUrl: buildWhatsAppReminderUrl(
      v.sellerPhone,
      `Hi ${v.sellerName}, reminder for the PropertyQ accompanied site visit for "${v.listingTitle}".`
    ),
  }));

  return NextResponse.json({
    visits,
    leads: store.leads,
    deals: store.deals,
    dealEvents: store.dealEvents,
    callLogs: store.callLogs,
    agreements: store.agreements,
    invoices: store.invoices,
  });
}
