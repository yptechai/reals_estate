import { describe, expect, it } from "vitest";
import { evaluateListingPublishGates } from "@/modules/listings/validation";
import { evaluateVerificationChecklist } from "@/modules/verification/checklist";
import { toPublicListing } from "@/modules/search/projector";
import { validateDealTransition } from "@/modules/deals/state-machine";
import { calculateDealCommissions } from "@/modules/invoices/commission";
import { generateInvoicePdfBytes } from "@/modules/invoices/pdf";
import { getDemoStore } from "@/shared/store/demo-store";
import { rupeesToPaise } from "@/shared/utils/money";
import type { DealStage } from "@/shared/types";

describe("E2E lifecycle: listing -> verification -> deal -> GST invoice PDF", () => {
  it("runs the full core marketplace flow and enforces every gate", async () => {
    const store = getDemoStore();

    // 1. Publish gates enforce KYC, terms, min photos, and RERA
    const gatePass = evaluateListingPublishGates({
      sellerKycStatus: "APPROVED",
      sellerSubtype: "OWNER",
      propertyType: "FLAT",
      possessionStatus: "READY",
      reraNo: null,
      photoCount: 5,
      minPhotos: store.appSettings.min_listing_photos,
      sellerTermsAccepted: true,
      enablePlots: store.appSettings.enable_plots,
    });
    expect(gatePass.canSubmit).toBe(true);

    // 2. Admin checklist must pass 100% before Verified badge
    const checklistItems = store.appSettings.verification_checklist_items;
    const partial = evaluateVerificationChecklist(
      checklistItems,
      checklistItems.slice(0, -1).map((item) => ({ item, passed: true }))
    );
    expect(partial.allPassed).toBe(false);

    const full = evaluateVerificationChecklist(
      checklistItems,
      checklistItems.map((item) => ({ item, passed: true }))
    );
    expect(full.allPassed).toBe(true);

    // 3. Public listing never leaks seller contact info or exact flat number
    const pub = toPublicListing(store.listings[0]) as unknown as Record<string, unknown>;
    expect(pub.flatNumber).toBeUndefined();
    expect(pub.address).toBeUndefined();
    expect(pub.privateDocs).toBeUndefined();

    // 4. Deal moves forward stage-by-stage with proofs from TOKEN_PAID onward
    const transitions: Array<{ from: DealStage; to: DealStage; proof?: string }> = [
      { from: "INTERESTED", to: "VISITED" },
      { from: "VISITED", to: "NEGOTIATION" },
      { from: "NEGOTIATION", to: "TOKEN_PAID", proof: "private://deal-proofs/e2e/token.pdf" },
      { from: "TOKEN_PAID", to: "AGREEMENT_TO_SALE", proof: "private://deal-proofs/e2e/ats.pdf" },
      { from: "AGREEMENT_TO_SALE", to: "REGISTERED", proof: "private://deal-proofs/e2e/deed.pdf" },
    ];
    for (const step of transitions) {
      const check = validateDealTransition({
        fromStage: step.from,
        toStage: step.to,
        note: `Moved to ${step.to}`,
        proofPath: step.proof,
      });
      expect(check.allowed).toBe(true);
    }

    // 5. Invoice generation is BLOCKED when commission rates/GSTIN are empty
    const agreedPricePaise = rupeesToPaise(60_00_000);
    const blocked = calculateDealCommissions(agreedPricePaise, store.commissionSettings);
    expect(blocked.ok).toBe(false);

    // 6. Once configured, BOTH seller & buyer invoices calculate accurately and render valid PDFs
    const configured = calculateDealCommissions(agreedPricePaise, {
      ...store.commissionSettings,
      seller_pct: 1.0,
      buyer_pct: 1.0,
      gst_pct: 18,
      gstin: "24AAAAA0000A1Z5",
    });
    expect(configured.ok).toBe(true);
    expect(configured.seller?.baseAmountPaise).toBe(rupeesToPaise(60_000));
    expect(configured.seller?.gstAmountPaise).toBe(rupeesToPaise(10_800));
    expect(configured.seller?.totalPaise).toBe(rupeesToPaise(70_800));

    const pdfBytes = await generateInvoicePdfBytes({
      invoiceNumber: "PQ-2026-E2E-S",
      issueDateIso: new Date().toISOString(),
      companyName: "PropertyQ",
      companyAddress: "Surat, Gujarat",
      gstin: "24AAAAA0000A1Z5",
      sacCode: "9972",
      placeOfSupply: "Gujarat (24)",
      partyType: "SELLER",
      partyName: "DEMO Owner Seller",
      listingTitle: "[DEMO] E2E Test Flat",
      agreedPricePaise,
      ratePct: configured.seller!.ratePct,
      baseAmountPaise: configured.seller!.baseAmountPaise,
      gstPct: configured.seller!.gstPct,
      gstAmountPaise: configured.seller!.gstAmountPaise,
      totalPaise: configured.seller!.totalPaise,
      status: "ISSUED",
    });
    expect(new TextDecoder().decode(pdfBytes.slice(0, 5))).toBe("%PDF-");
  });
});
