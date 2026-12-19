import { describe, expect, it } from "vitest";
import { en } from "@/shared/i18n/dictionaries/en";
import { gu } from "@/shared/i18n/dictionaries/gu";
import { hi } from "@/shared/i18n/dictionaries/hi";

function collectKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      return collectKeys(value as Record<string, unknown>, full);
    }
    return [full];
  });
}

describe("i18n dictionaries", () => {
  it("has identical key structure across en, gu, and hi", () => {
    const enKeys = collectKeys(en as unknown as Record<string, unknown>).sort();
    const guKeys = collectKeys(gu as unknown as Record<string, unknown>).sort();
    const hiKeys = collectKeys(hi as unknown as Record<string, unknown>).sort();

    expect(guKeys).toEqual(enKeys);
    expect(hiKeys).toEqual(enKeys);
  });

  it("marks Gujarati and Hindi machine drafts for human review", () => {
    expect(gu.meta.reviewStatus).toBe("MACHINE_DRAFT_NEEDS_HUMAN_REVIEW");
    expect(hi.meta.reviewStatus).toBe("MACHINE_DRAFT_NEEDS_HUMAN_REVIEW");
  });
});
