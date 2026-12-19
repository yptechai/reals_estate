/**
 * All monetary values in PropertyQ are stored as integer paise (INR * 100).
 * Never use floating point math for persisted money values.
 */

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}

export function paiseToRupees(paise: number): number {
  return Math.round(paise) / 100;
}

export function formatInrFromPaise(
  paise: number,
  options: { compact?: boolean; includeDecimals?: boolean } = {}
): string {
  const rupees = paise / 100;

  if (options.compact) {
    const abs = Math.abs(rupees);
    const sign = rupees < 0 ? "-" : "";
    if (abs >= 1_00_00_000) {
      return `${sign}₹${(abs / 1_00_00_000).toFixed(2)} Cr`;
    }
    if (abs >= 1_00_000) {
      return `${sign}₹${(abs / 1_00_000).toFixed(2)} L`;
    }
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: options.includeDecimals ? 2 : 0,
    maximumFractionDigits: options.includeDecimals ? 2 : 0,
  }).format(rupees);
}

export function calculatePricePerSqftPaise(
  pricePaise: number,
  areaSqft: number
): number | null {
  if (!Number.isFinite(pricePaise) || !Number.isFinite(areaSqft) || areaSqft <= 0) {
    return null;
  }
  return Math.round(pricePaise / areaSqft);
}

export function calculatePercentagePaise(amountPaise: number, pct: number): number {
  if (!Number.isFinite(amountPaise) || !Number.isFinite(pct) || amountPaise < 0 || pct < 0) {
    return 0;
  }
  return Math.round((amountPaise * pct) / 100);
}
