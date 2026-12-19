import type { CommissionSettings, PartyType } from "@/shared/types";
import { calculatePercentagePaise } from "@/shared/utils/money";

export interface CommissionCalculationItem {
  partyType: PartyType;
  ratePct: number;
  baseAmountPaise: number;
  gstPct: number;
  gstAmountPaise: number;
  cgstPaise: number;
  sgstPaise: number;
  totalPaise: number;
  sacCode: string;
}

export interface CommissionCalculationResult {
  ok: boolean;
  error?: string;
  seller?: CommissionCalculationItem;
  buyer?: CommissionCalculationItem;
}

/**
 * Validates that admin commission rates and GSTIN are configured, then computes
 * exact integer-paise seller & buyer commissions with intra-state Gujarat GST breakup.
 */
export function calculateDealCommissions(
  agreedPricePaise: number,
  settings: CommissionSettings
): CommissionCalculationResult {
  if (!Number.isFinite(agreedPricePaise) || agreedPricePaise <= 0) {
    return { ok: false, error: "Agreed sale price must be greater than zero." };
  }

  const missing: string[] = [];
  if (settings.seller_pct === null || settings.seller_pct === undefined) {
    missing.push("seller commission %");
  }
  if (settings.buyer_pct === null || settings.buyer_pct === undefined) {
    missing.push("buyer commission %");
  }
  if (!settings.gstin || settings.gstin.trim().length === 0) {
    missing.push("GSTIN");
  }
  if (settings.gst_pct === null || settings.gst_pct === undefined) {
    missing.push("GST %");
  }

  if (missing.length > 0) {
    return {
      ok: false,
      error: `Invoice generation blocked: missing ${missing.join(", ")} in Admin Settings.`,
    };
  }

  const gstPct = Number(settings.gst_pct);
  const sacCode = settings.sac_code || "9972";

  const buildItem = (partyType: PartyType, ratePct: number): CommissionCalculationItem => {
    const baseAmountPaise = calculatePercentagePaise(agreedPricePaise, ratePct);
    const gstAmountPaise = calculatePercentagePaise(baseAmountPaise, gstPct);
    const cgstPaise = Math.floor(gstAmountPaise / 2);
    const sgstPaise = gstAmountPaise - cgstPaise;
    return {
      partyType,
      ratePct,
      baseAmountPaise,
      gstPct,
      gstAmountPaise,
      cgstPaise,
      sgstPaise,
      totalPaise: baseAmountPaise + gstAmountPaise,
      sacCode,
    };
  };

  return {
    ok: true,
    seller: buildItem("SELLER", Number(settings.seller_pct)),
    buyer: buildItem("BUYER", Number(settings.buyer_pct)),
  };
}
