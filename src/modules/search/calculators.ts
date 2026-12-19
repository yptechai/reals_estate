import { calculatePercentagePaise } from "@/shared/utils/money";

export interface StampDutyInput {
  agreementValuePaise: number;
  jantriValuePaise: number;
  stampDutyPct: number;       // from app_settings
  registrationFeePct: number; // from app_settings
  isSoleFemaleBuyer: boolean;
}

export interface StampDutyResult {
  taxableValuePaise: number;
  stampDutyPaise: number;
  registrationFeePaise: number;
  totalPaise: number;
  usedJantri: boolean;
  registrationWaived: boolean;
}

/**
 * Indicative Gujarat stamp duty & registration calculation.
 * Rates MUST come from app_settings — never hardcoded.
 */
export function calculateStampDuty(input: StampDutyInput): StampDutyResult {
  const agreement = Math.max(0, Math.round(input.agreementValuePaise));
  const jantri = Math.max(0, Math.round(input.jantriValuePaise));
  const usedJantri = jantri > agreement;
  const taxableValuePaise = usedJantri ? jantri : agreement;

  const stampDutyPaise = calculatePercentagePaise(taxableValuePaise, input.stampDutyPct);
  const registrationFeePaise = input.isSoleFemaleBuyer
    ? 0
    : calculatePercentagePaise(taxableValuePaise, input.registrationFeePct);

  return {
    taxableValuePaise,
    stampDutyPaise,
    registrationFeePaise,
    totalPaise: stampDutyPaise + registrationFeePaise,
    usedJantri,
    registrationWaived: input.isSoleFemaleBuyer,
  };
}

export interface EmiInput {
  loanAmountPaise: number;
  annualInterestPct: number;
  tenureYears: number;
}

export interface EmiResult {
  monthlyEmiPaise: number;
  totalInterestPaise: number;
  totalPayablePaise: number;
}

export function calculateEmi(input: EmiInput): EmiResult {
  const principal = Math.max(0, Math.round(input.loanAmountPaise));
  const months = Math.max(1, Math.round(input.tenureYears * 12));
  const monthlyRate = input.annualInterestPct / 12 / 100;

  if (principal === 0) {
    return { monthlyEmiPaise: 0, totalInterestPaise: 0, totalPayablePaise: 0 };
  }

  let monthlyEmiPaise: number;
  if (monthlyRate <= 0) {
    monthlyEmiPaise = Math.round(principal / months);
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyEmiPaise = Math.round((principal * monthlyRate * factor) / (factor - 1));
  }

  const totalPayablePaise = monthlyEmiPaise * months;
  const totalInterestPaise = Math.max(0, totalPayablePaise - principal);

  return {
    monthlyEmiPaise,
    totalInterestPaise,
    totalPayablePaise,
  };
}
