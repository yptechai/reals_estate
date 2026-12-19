import { describe, expect, it } from "vitest";
import {
  calculatePercentagePaise,
  calculatePricePerSqftPaise,
  formatInrFromPaise,
  paiseToRupees,
  rupeesToPaise,
} from "@/shared/utils/money";

describe("money utils (integer paise)", () => {
  it("converts rupees to paise and back accurately", () => {
    expect(rupeesToPaise(4400)).toBe(440000);
    expect(rupeesToPaise(1234.56)).toBe(123456);
    expect(paiseToRupees(440000)).toBe(4400);
  });

  it("calculates price per sq ft in integer paise", () => {
    const price = rupeesToPaise(44_00_000); // 44 L
    expect(calculatePricePerSqftPaise(price, 1000)).toBe(rupeesToPaise(4400));
    expect(calculatePricePerSqftPaise(price, 0)).toBeNull();
  });

  it("calculates percentage in rounded integer paise", () => {
    const price = rupeesToPaise(50_00_000); // 50 L
    expect(calculatePercentagePaise(price, 1)).toBe(rupeesToPaise(50_000));
    expect(calculatePercentagePaise(price, 4.9)).toBe(rupeesToPaise(2_45_000));
  });

  it("formats compact INR labels cleanly", () => {
    expect(formatInrFromPaise(rupeesToPaise(45_00_000), { compact: true })).toBe("₹45.00 L");
    expect(formatInrFromPaise(rupeesToPaise(1_25_00_000), { compact: true })).toBe("₹1.25 Cr");
  });
});
