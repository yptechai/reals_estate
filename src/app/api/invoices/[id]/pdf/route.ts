import { NextResponse } from "next/server";
import { getDemoStore } from "@/shared/store/demo-store";
import { generateInvoicePdfBytes } from "@/modules/invoices/pdf";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const store = getDemoStore();
  const inv = store.invoices.find((i) => i.id === id);
  if (!inv) {
    return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
  }

  const cs = store.commissionSettings;
  const pdfBytes = await generateInvoicePdfBytes({
    invoiceNumber: inv.number,
    issueDateIso: inv.createdAt,
    companyName: cs.company_name,
    companyAddress: cs.company_address ?? "Surat, Gujarat",
    gstin: cs.gstin ?? "GSTIN-NOT-CONFIGURED",
    sacCode: inv.sacCode,
    placeOfSupply: inv.placeOfSupply,
    partyType: inv.partyType,
    partyName: inv.partyName,
    listingTitle: inv.listingTitle,
    agreedPricePaise: inv.agreedPricePaise,
    ratePct: inv.ratePct,
    baseAmountPaise: inv.baseAmountPaise,
    gstPct: inv.gstPct,
    gstAmountPaise: inv.gstAmountPaise,
    totalPaise: inv.totalPaise,
    status: inv.status,
    paymentRef: inv.paymentRef,
  });

  return new Response(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${inv.number}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
