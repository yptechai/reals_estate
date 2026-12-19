export interface ChecklistEvaluation {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  missingItems: string[];
}

export interface VerificationCheckInput {
  item: string;
  passed: boolean;
  comment?: string;
}

export function evaluateVerificationChecklist(
  requiredItems: string[],
  checks: VerificationCheckInput[]
): ChecklistEvaluation {
  const checkMap = new Map(checks.map((c) => [c.item, c.passed]));
  const missingItems = requiredItems.filter((item) => checkMap.get(item) !== true);

  return {
    allPassed: missingItems.length === 0 && requiredItems.length > 0,
    passedCount: requiredItems.length - missingItems.length,
    totalCount: requiredItems.length,
    missingItems,
  };
}

export const CHECKLIST_LABELS: Record<string, string> = {
  owner_id_matches: "Owner / ID matches uploaded KYC document",
  ownership_doc_uploaded: "Ownership / sale deed document uploaded",
  rera_checked: "RERA number checked against Gujarat RERA portal",
  photos_and_pin_plausible: "Photos are real & map pin is plausible",
  price_sanity_checked: "Price sanity checked vs micro-market average",
  duplicate_check_passed: "No duplicate listing (same address, area & price)",
};
