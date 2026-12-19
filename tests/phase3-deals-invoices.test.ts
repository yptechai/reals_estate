import { describe, expect, it } from "vitest";
import { validateDealTransition } from "@/modules/deals/state-machine";
import { calculateDealCommissions } from "@/modules/invoices/commission";
import { generateInvoicePdfBytes } from "@/modules/invoices/pdf";
import { buildWhatsAppReminderUrl } from "@/modules/visits/whatsapp";
import { rupeesToPaise } from "@/shared/utils/money";
import type { CommissionSettings } from "@/shared/types";

describe("deal state machine", () => {
  it("blocks backward transitions unless admin override", () => {
    const blocked = validateDealTransition({
      fromStage: "NEGOTIATION",
      toStage: "VISITED",
      note: "Trying to move back",
    });
    expect(blocked.allowed).toBe(false);

    const allowed = validateDealTransition({
      fromStage: "NEGOTIATION",
      toStage: "VISITED",
      note: "Admin correction",
      isAdminOverride: true,
    });
    expect(allowed.allowed).toBe(true);
  });

  it("requires proof upload from TOKEN_PAID onward", () => {
    expect(
      validateDealTransition({
        fromStage: "NEGOTIATION",
        toStage: "TOKEN_PAID",
        note: "Buyer paid token",
      }).allowed
    ).toBe(false);

    expect(
      validateDealTransition({
        fromStage: "NEGOTIATION",
        toStage: "TOKEN_PAID",
        note: "Buyer paid token",
        proofPath: "private://deal-proofs/deal-1/token.pdf",
      }).allowed
    ).toBe(true);
  });

  it("requires lostReason when marking CLOSED_LOST", () => {
    expect(
      validateDealTransition({
        fromStage: "VISITED",
        toStage: "CLOSED_LOST",
        note: "Buyer dropped out",
      }).allowed
    ).toBe(false);

    expect(
      validateDealTransition({
        fromStage: "VISITED",
        toStage: "CLOSED_LOST",
        note: "Buyer dropped out",
        lostReason: "Budget mismatch",
      }).allowed
    ).toBe(true);
  });
});

describe("commission & GST invoice math", () => {
  const emptySettings: CommissionSettings = {
    id: "default",
    seller_pct: null,
    buyer_pct: null,
    gst_pct: 18,
    gstin: null,
    sac_code: "9972",
    company_name: "PropertyQ",
    company_address: "Surat, Gujarat",
    company_state: "Gujarat",
    updated_by: null,
    updated_at: new Date().toISOString(),
  };

  it("blocks invoice generation when rates or GSTIN are missing", () => {
    const res = calculateDealCommissions(rupeesToPaise(50_00_000), emptySettings);
    expect(res.ok).toBe(false);
    expect(res.error).toContain("Invoice generation blocked");
  });

  it("calculates seller and buyer commissions + 18% GST in integer paise", () => {
    const res = calculateDealCommissions(rupeesToPaise(1_00_00_000), {
      ...emptySettings,
      seller_pct: 1.0,
      buyer_pct: 0.5,
      gstin: "24AAAAA0000A1Z5",
    });
    expect(res.ok).toBe(true);
    expect(res.seller?.baseAmountPaise).toBe(rupeesToPaise(1_00_000));
    expect(res.seller?.gstAmountPaise).toBe(rupeesToPaise(18_000));
    expect(res.seller?.totalPaise).toBe(rupeesToPaise(1_18_000));

    expect(res.buyer?.baseAmountPaise).toBe(rupeesToPaise(50_000));
    expect(res.buyer?.gstAmountPaise).toBe(rupeesToPaise(9_000));
    expect(res.buyer?.totalPaise).toBe(rupeesToPaise(59_000));
  });

  it("generates valid binary PDF bytes", async () => {
    const bytes = await generateInvoicePdfBytes({
      invoiceNumber: "PQ-2026-0001-S",
      issueDateIso: new Date().toISOString(),
      companyName: "PropertyQ",
      companyAddress: "Surat, Gujarat",
      gstin: "24AAAAA0000A1Z5",
      sacCode: "9972",
      placeOfSupply: "Gujarat (24)",
      partyType: "SELLER",
      partyName: "DEMO Owner Seller",
      listingTitle: "[DEMO] 3 BHK Flat in Vesu",
      agreedPricePaise: rupeesToPaise(50_00_000),
      ratePct: 1,
      baseAmountPaise: rupeesToPaise(50_000),
      gstPct: 18,
      gstAmountPaise: rupeesToPaise(9_000),
      totalPaise: rupeesToPaise(59_000),
      status: "ISSUED",
    });
    expect(bytes.length).toBeGreaterThan(500);
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");
  });
});

describe("WhatsApp reminder URL helper", () => {
  it("normalizes 10-digit Indian phone numbers to wa.me links", () => {
    const url = buildWhatsAppReminderUrl("9876543210", "Visit at 11:30");
    expect(url).toBe("https://wa.me/919876543210?text=Visit%20at%2011%3A30");
  });
});
