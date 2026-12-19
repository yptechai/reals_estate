import { z } from "zod";

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform((raw) => raw.replace(/\D/g, ""))
  .transform((digits) => {
    if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
    return digits;
  })
  .refine((digits) => /^[6-9]\d{9}$/.test(digits), {
    message: "Enter a valid 10-digit Indian mobile number.",
  })
  .transform((digits) => `+91${digits}`);

export const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "OTP must be 6 digits.");

export const sendOtpRequestSchema = z.object({
  phone: indianPhoneSchema,
});

export const verifyOtpRequestSchema = z.object({
  phone: indianPhoneSchema,
  code: otpCodeSchema,
  role: z.enum(["BUYER", "SELLER"]).default("BUYER"),
  sellerSubtype: z.enum(["OWNER", "BUILDER", "BROKER"]).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().optional().or(z.literal("")),
  consentAccount: z.boolean().refine((v) => v === true, {
    message: "Account consent is required under DPDP notice.",
  }),
  consentMarketing: z.boolean().default(false),
  consentAlerts: z.boolean().default(false),
  utmSource: z.string().trim().max(100).optional(),
});
