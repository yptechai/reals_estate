import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatInrFromPaise } from "@/shared/utils/money";
import { formatIstDate } from "@/shared/utils/date";
import type { PartyType } from "@/shared/types";

export interface InvoicePdfPayload {
  invoiceNumber: string;
  issueDateIso: string;
  companyName: string;
  companyAddress: string;
  gstin: string;
  sacCode: string;
  placeOfSupply: string;
  partyType: PartyType;
  partyName: string;
  listingTitle: string;
  agreedPricePaise: number;
  ratePct: number;
  baseAmountPaise: number;
  gstPct: number;
  gstAmountPaise: number;
  totalPaise: number;
  status: string;
  paymentRef?: string | null;
}

function formatPdfInr(paise: number, includeDecimals = false): string {
  return formatInrFromPaise(paise, { includeDecimals }).replace(/₹/g, "INR ");
}

export async function generateInvoicePdfBytes(payload: InvoicePdfPayload): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const primary = rgb(0.059, 0.161, 0.259);
  const muted = rgb(0.28, 0.33, 0.41);
  const ink = rgb(0.06, 0.09, 0.16);
  const line = rgb(0.85, 0.88, 0.92);

  let y = 780;
  const x = 48;

  // Header
  page.drawText(payload.companyName.toUpperCase(), { x, y, size: 18, font: bold, color: primary });
  page.drawText("TAX INVOICE (BROKERAGE COMMISSION)", {
    x: 310,
    y: y + 2,
    size: 11,
    font: bold,
    color: primary,
  });
  y -= 18;
  page.drawText(payload.companyAddress, { x, y, size: 9, font, color: muted });
  y -= 14;
  page.drawText(`GSTIN: ${payload.gstin}`, { x, y, size: 9, font: bold, color: ink });
  y -= 14;
  page.drawText(`Place of Supply: ${payload.placeOfSupply}`, { x, y, size: 9, font, color: muted });

  y -= 20;
  page.drawLine({ start: { x, y }, end: { x: 547, y }, thickness: 1, color: line });
  y -= 24;

  // Invoice meta
  page.drawText(`Invoice No: ${payload.invoiceNumber}`, { x, y, size: 10, font: bold, color: ink });
  page.drawText(`Date: ${formatIstDate(payload.issueDateIso)}`, {
    x: 380,
    y,
    size: 10,
    font,
    color: ink,
  });
  y -= 16;
  page.drawText(`Bill To (${payload.partyType}): ${payload.partyName}`, {
    x,
    y,
    size: 10,
    font,
    color: ink,
  });
  page.drawText(`Status: ${payload.status}`, { x: 380, y, size: 10, font: bold, color: primary });
  y -= 16;
  page.drawText(`Property: ${payload.listingTitle}`, { x, y, size: 9, font, color: muted });
  y -= 14;
  page.drawText(
    `Agreed Sale Value: ${formatPdfInr(payload.agreedPricePaise)}`,
    { x, y, size: 9, font, color: muted }
  );

  y -= 28;
  // Table header
  page.drawRectangle({ x, y: y - 6, width: 499, height: 22, color: rgb(0.95, 0.96, 0.98) });
  page.drawText("Description", { x: x + 8, y: y + 1, size: 9, font: bold, color: ink });
  page.drawText("SAC", { x: 300, y: y + 1, size: 9, font: bold, color: ink });
  page.drawText("Rate", { x: 365, y: y + 1, size: 9, font: bold, color: ink });
  page.drawText("Amount (INR)", { x: 455, y: y + 1, size: 9, font: bold, color: ink });
  y -= 30;

  // Base commission line
  const cgstPaise = Math.floor(payload.gstAmountPaise / 2);
  const sgstPaise = payload.gstAmountPaise - cgstPaise;

  const drawRow = (label: string, sac: string, rate: string, amountPaise: number, isBold = false) => {
    const f = isBold ? bold : font;
    page.drawText(label, { x: x + 8, y, size: 9.5, font: f, color: ink });
    page.drawText(sac, { x: 300, y, size: 9.5, font: f, color: ink });
    page.drawText(rate, { x: 365, y, size: 9.5, font: f, color: ink });
    page.drawText(formatPdfInr(amountPaise, true), {
      x: 445,
      y,
      size: 9.5,
      font: f,
      color: ink,
    });
    y -= 22;
  };

  drawRow(
    `Brokerage Commission (${payload.partyType})`,
    payload.sacCode,
    `${payload.ratePct}%`,
    payload.baseAmountPaise
  );
  drawRow(`CGST`, payload.sacCode, `${(payload.gstPct / 2).toFixed(1)}%`, cgstPaise);
  drawRow(`SGST`, payload.sacCode, `${(payload.gstPct / 2).toFixed(1)}%`, sgstPaise);

  page.drawLine({ start: { x, y: y + 8 }, end: { x: 547, y: y + 8 }, thickness: 1, color: line });
  y -= 6;
  drawRow("TOTAL PAYABLE", "", "", payload.totalPaise, true);

  if (payload.paymentRef) {
    y -= 12;
    page.drawText(`Payment Reference: ${payload.paymentRef}`, {
      x,
      y,
      size: 9,
      font,
      color: muted,
    });
  }

  y -= 40;
  page.drawText(
    "This is a system-generated invoice from PropertyQ MVP. Verify GST details and legal entity info before production filing.",
    { x, y, size: 8, font, color: muted }
  );

  return doc.save();
}
