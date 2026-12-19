import type { DealStage } from "@/shared/types";

export const DEAL_STAGE_ORDER: DealStage[] = [
  "INTERESTED",
  "VISITED",
  "NEGOTIATION",
  "TOKEN_PAID",
  "AGREEMENT_TO_SALE",
  "REGISTERED",
];

export const PROOF_REQUIRED_STAGES: DealStage[] = [
  "TOKEN_PAID",
  "AGREEMENT_TO_SALE",
  "REGISTERED",
];

export const DEAL_STAGE_LABELS: Record<DealStage, string> = {
  INTERESTED: "Interested",
  VISITED: "Visited",
  NEGOTIATION: "Negotiation",
  TOKEN_PAID: "Token Paid",
  AGREEMENT_TO_SALE: "Agreement to Sale",
  REGISTERED: "Registered (Won)",
  CLOSED_LOST: "Closed Lost",
};

export interface TransitionInput {
  fromStage: DealStage;
  toStage: DealStage;
  note: string;
  proofPath?: string | null;
  lostReason?: string | null;
  isAdminOverride?: boolean;
}

export interface TransitionResult {
  allowed: boolean;
  reason?: string;
}

export function validateDealTransition(input: TransitionInput): TransitionResult {
  const { fromStage, toStage, note, proofPath, lostReason, isAdminOverride } = input;

  if (!note || note.trim().length < 2) {
    return { allowed: false, reason: "A note is required for every deal stage change." };
  }

  if (fromStage === toStage) {
    return { allowed: false, reason: `Deal is already in ${toStage}.` };
  }

  if (toStage === "CLOSED_LOST") {
    if (!lostReason || lostReason.trim().length < 3) {
      return { allowed: false, reason: "A reason is required when marking a deal CLOSED_LOST." };
    }
    if (fromStage === "REGISTERED" && !isAdminOverride) {
      return { allowed: false, reason: "Cannot mark a REGISTERED deal as lost without admin override." };
    }
    return { allowed: true };
  }

  if (fromStage === "CLOSED_LOST" && !isAdminOverride) {
    return { allowed: false, reason: "Reopening a CLOSED_LOST deal requires admin override." };
  }

  const fromIdx = DEAL_STAGE_ORDER.indexOf(fromStage);
  const toIdx = DEAL_STAGE_ORDER.indexOf(toStage);

  if (toIdx < 0) {
    return { allowed: false, reason: `Invalid target stage: ${toStage}.` };
  }

  if (fromIdx >= 0 && toIdx < fromIdx && !isAdminOverride) {
    return {
      allowed: false,
      reason: `Cannot move deal backward from ${fromStage} to ${toStage} without admin override.`,
    };
  }

  if (PROOF_REQUIRED_STAGES.includes(toStage) && (!proofPath || proofPath.trim().length === 0)) {
    return {
      allowed: false,
      reason: `Proof document upload is required to move a deal to ${toStage}.`,
    };
  }

  return { allowed: true };
}
