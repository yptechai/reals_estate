import { describe, expect, it } from "vitest";
import { calculateEmi, calculateStampDuty } from "@/modules/search/calculators";
import { toPublicListing } from "@/modules/search/projector";
import { filterAndSortListings } from "@/modules/search/filters";
import { getDemoStore } from "@/shared/store/demo-store";
import { rupeesToPaise } from "@/shared/utils/money";

describe("stamp duty & EMI calculators", () => {
  it("uses higher of agreement or jantri value", () => {
    const res = calculateStampDuty({
      agreementValuePaise: rupeesToPaise(50_00_000),
      jantriValuePaise: rupeesToPaise(60_00_000),
      stampDutyPct: 4.9,
      registrationFeePct: 1.0,
      isSoleFemaleBuyer: false,
    });
    expect(res.usedJantri).toBe(true);
    expect(res.taxableValuePaise).toBe(rupeesToPaise(60_00_000));
    expect(res.stampDutyPaise).toBe(rupeesToPaise(2_94_000));
    expect(res.registrationFeePaise).toBe(rupeesToPaise(60_000));
    expect(res.totalPaise).toBe(rupeesToPaise(3_54_000));
  });

  it("waives registration fee for sole female buyer", () => {
    const res = calculateStampDuty({
      agreementValuePaise: rupeesToPaise(50_00_000),
      jantriValuePaise: rupeesToPaise(45_00_000),
      stampDutyPct: 4.9,
      registrationFeePct: 1.0,
      isSoleFemaleBuyer: true,
    });
    expect(res.usedJantri).toBe(false);
    expect(res.registrationWaived).toBe(true);
    expect(res.registrationFeePaise).toBe(0);
    expect(res.stampDutyPaise).toBe(rupeesToPaise(2_45_000));
  });

  it("calculates accurate monthly EMI", () => {
    const res = calculateEmi({
      loanAmountPaise: rupeesToPaise(40_00_000),
      annualInterestPct: 8.75,
      tenureYears: 20,
    });
    expect(Math.round(res.monthlyEmiPaise / 100)).toBeGreaterThan(35000);
    expect(Math.round(res.monthlyEmiPaise / 100)).toBeLessThan(36000);
  });
});

describe("public listing projector (anti-leakage)", () => {
  it("strips seller contact info, flat number, exact address, and private docs", () => {
    const store = getDemoStore();
    const raw = store.listings[0];
    const pub = toPublicListing(raw) as unknown as Record<string, unknown>;

    expect(pub.address).toBeUndefined();
    expect(pub.flatNumber).toBeUndefined();
    expect(pub.privateDocs).toBeUndefined();
    expect(pub.sellerPhone).toBeUndefined();
    expect(pub.sellerEmail).toBeUndefined();
    expect(pub.approxLat).toBeDefined();
    expect(pub.approxLng).toBeDefined();
  });

  it("filters and sorts published listings properly", () => {
    const store = getDemoStore();
    const published = store.listings
      .filter((l) => l.status === "PUBLISHED")
      .map(toPublicListing);

    const asc = filterAndSortListings(published, { sort: "price_asc" });
    expect(asc[0].pricePaise).toBeLessThanOrEqual(asc[asc.length - 1].pricePaise);

    const vesuOnly = filterAndSortListings(published, { microMarket: "vesu" });
    for (const item of vesuOnly) {
      expect(item.microMarketSlug).toBe("vesu");
    }
  });
});
