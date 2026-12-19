import { z } from "zod";

export const commissionSettingsUpdateSchema = z.object({
  seller_pct: z.number().min(0).max(20).nullable(),
  buyer_pct: z.number().min(0).max(20).nullable(),
  gst_pct: z.number().min(0).max(50),
  gstin: z
    .string()
    .trim()
    .max(20)
    .nullable()
    .transform((v) => (v === "" ? null : v)),
  sac_code: z.string().trim().min(2).max(12),
  company_name: z.string().trim().min(2).max(120),
  company_address: z.string().trim().max(300).nullable().optional(),
  company_state: z.string().trim().min(2).max(60).default("Gujarat"),
});

export const appSettingsUpdateSchema = z.object({
  stamp_duty_pct: z.number().min(0).max(20),
  registration_fee_pct: z.number().min(0).max(10),
  listing_expiry_days: z.number().int().min(7).max(365),
  min_listing_photos: z.number().int().min(1).max(20),
  enable_plots: z.boolean(),
  monthly_marketing_cost_paise: z.number().int().min(0),
  visit_slots: z.array(z.string().trim().min(3).max(20)).min(1),
  verification_checklist_items: z.array(z.string().trim().min(2).max(80)).min(1),
});

export const agreementTemplateCreateSchema = z.object({
  type: z.enum(["BUYER", "SELLER"]),
  version: z.string().trim().min(2).max(40),
  body_en: z.string().trim().min(10).max(8000),
  body_gu: z.string().trim().max(8000).default(""),
  body_hi: z.string().trim().max(8000).default(""),
});

export const verificationActionSchema = z.object({
  action: z.enum(["APPROVE", "REQUEST_CHANGES", "REJECT"]),
  comment: z.string().trim().max(1000).default(""),
  reraCheckedAt: z.string().optional().nullable(),
  checks: z
    .array(
      z.object({
        item: z.string().trim().min(1),
        passed: z.boolean(),
        comment: z.string().trim().max(500).optional(),
      })
    )
    .default([]),
});
