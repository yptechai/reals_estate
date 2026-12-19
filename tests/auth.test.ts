import { describe, expect, it } from "vitest";
import {
  indianPhoneSchema,
  otpCodeSchema,
  verifyOtpRequestSchema,
} from "@/modules/auth/validation";
import {
  getDefaultDashboardPath,
  isAdminRole,
  isStaffRole,
  isSuperAdminRole,
} from "@/modules/auth/rbac";

describe("auth validation", () => {
  it("normalizes Indian phone numbers to +91 format", () => {
    expect(indianPhoneSchema.parse("9876543210")).toBe("+919876543210");
    expect(indianPhoneSchema.parse("+91 98765 43210")).toBe("+919876543210");
    expect(indianPhoneSchema.parse("09876543210")).toBe("+919876543210");
  });

  it("rejects invalid phone numbers and OTPs", () => {
    expect(() => indianPhoneSchema.parse("12345")).toThrow();
    expect(() => otpCodeSchema.parse("12ab")).toThrow();
    expect(otpCodeSchema.parse("456789")).toBe("456789");
  });

  it("requires DPDP account consent on OTP verify", () => {
    expect(() =>
      verifyOtpRequestSchema.parse({
        phone: "9876543210",
        code: "123456",
        role: "BUYER",
        consentAccount: false,
      })
    ).toThrow();
  });
});

describe("rbac helpers", () => {
  it("classifies roles properly", () => {
    expect(isStaffRole("BUYER")).toBe(false);
    expect(isStaffRole("SELLER")).toBe(false);
    expect(isStaffRole("AGENT")).toBe(true);
    expect(isAdminRole("AGENT")).toBe(false);
    expect(isAdminRole("ADMIN")).toBe(true);
    expect(isSuperAdminRole("ADMIN")).toBe(false);
    expect(isSuperAdminRole("SUPER_ADMIN")).toBe(true);
    expect(getDefaultDashboardPath("ADMIN")).toContain("view=admin");
  });
});
