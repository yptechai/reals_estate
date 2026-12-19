import { describe, expect, it } from "vitest";
import {
  evaluateListingPublishGates,
  sellerOnboardingSchema,
} from "@/modules/listings/validation";
import { evaluateVerificationChecklist } from "@/modules/verification/checklist";

describe("seller onboarding KYC validation", () => {
  it("requires company name and RERA project number for BUILDER", () => {
    expect(() =>
      sellerOnboardingSchema.parse({
        subtype: "BUILDER",
        name: "Demo Builder",
        email: "builder@example.com",
        city: "Surat",
        kycDocType: "PAN",
        kycDocFileName: "pan.pdf",
        consentKyc: true,
      })
    ).toThrow(/company name|RERA/i);
  });

  it("requires RERA agent number for BROKER", () => {
    expect(() =>
      sellerOnboardingSchema.parse({
        subtype: "BROKER",
        name: "Demo Broker",
        email: "broker@example.com",
        city: "Surat",
        kycDocType: "PAN",
        kycDocFileName: "pan.pdf",
        consentKyc: true,
      })
    ).toThrow(/RERA agent/i);
  });

  it("rejects full 12-digit Aadhaar numbers in notes or filename", () => {
    expect(() =>
      sellerOnboardingSchema.parse({
        subtype: "OWNER",
        name: "Demo Owner",
        email: "owner@example.com",
        city: "Surat",
        kycDocType: "OTHER_GOVT_ID",
        kycDocFileName: "id.pdf",
        kycNotes: "Aadhaar 1234 5678 9012",
        consentKyc: true,
      })
    ).toThrow(/Aadhaar/i);
  });
});

describe("listing publish gates", () => {
  it("blocks submission when KYC is pending, terms missing, photos < min, or plot flag OFF", () => {
    const res = evaluateListingPublishGates({
      sellerKycStatus: "PENDING_KYC",
      sellerSubtype: "BUILDER",
      propertyType: "PLOT",
      possessionStatus: "UNDER_CONSTRUCTION",
      reraNo: null,
      photoCount: 3,
      minPhotos: 5,
      sellerTermsAccepted: false,
      enablePlots: false,
    });
    expect(res.canSubmit).toBe(false);
    expect(res.reasons.length).toBeGreaterThanOrEqual(4);
  });

  it("allows submission when all gates pass", () => {
    const res = evaluateListingPublishGates({
      sellerKycStatus: "APPROVED",
      sellerSubtype: "BUILDER",
      propertyType: "FLAT",
      possessionStatus: "UNDER_CONSTRUCTION",
      reraNo: "PR/GJ/SURAT/DEMO/2026/0001",
      photoCount: 5,
      minPhotos: 5,
      sellerTermsAccepted: true,
      enablePlots: false,
    });
    expect(res.canSubmit).toBe(true);
    expect(res.reasons).toHaveLength(0);
  });
});

describe("verification checklist evaluator", () => {
  it("passes only when every required checklist item is true", () => {
    const required = ["owner_id_matches", "rera_checked", "duplicate_check_passed"];

    const partial = evaluateVerificationChecklist(required, [
      { item: "owner_id_matches", passed: true },
      { item: "rera_checked", passed: false },
      { item: "duplicate_check_passed", passed: true },
    ]);
    expect(partial.allPassed).toBe(false);
    expect(partial.missingItems).toEqual(["rera_checked"]);

    const complete = evaluateVerificationChecklist(required, [
      { item: "owner_id_matches", passed: true },
      { item: "rera_checked", passed: true },
      { item: "duplicate_check_passed", passed: true },
    ]);
    expect(complete.allPassed).toBe(true);
    expect(complete.passedCount).toBe(3);
  });
});
