import { describe, expect, it } from "vitest";
import {
  SEED_AGREEMENT_TEMPLATES,
  SEED_LISTINGS,
  SEED_MICRO_MARKETS,
  SEED_USERS,
} from "../supabase/seed-data";

describe("seed data integrity", () => {
  it("seeds the 11 required Surat micro-markets", () => {
    expect(SEED_MICRO_MARKETS).toHaveLength(11);
    const names = SEED_MICRO_MARKETS.map((m) => m.name);
    for (const required of [
      "Vesu",
      "VIP Road (Vesu)",
      "Pal",
      "Adajan",
      "Piplod",
      "City Light",
      "Althan",
      "Bhimrad",
      "Palanpur",
      "Jahangir Pura",
      "Dindoli",
    ]) {
      expect(names).toContain(required);
    }
  });

  it("seeds all required roles with DEMO-only contact info", () => {
    expect(SEED_USERS.filter((u) => u.role === "SUPER_ADMIN")).toHaveLength(1);
    expect(SEED_USERS.filter((u) => u.role === "ADMIN")).toHaveLength(1);
    expect(SEED_USERS.filter((u) => u.role === "AGENT")).toHaveLength(2);
    expect(SEED_USERS.filter((u) => u.role === "SELLER")).toHaveLength(3);
    expect(SEED_USERS.filter((u) => u.role === "BUYER")).toHaveLength(2);
    for (const u of SEED_USERS) {
      expect(u.email).toMatch(/\.example\.com$/);
      expect(u.name).toContain("DEMO");
    }
  });

  it("marks all 20 listings as DEMO and keeps agreement templates as PLACEHOLDER", () => {
    expect(SEED_LISTINGS).toHaveLength(20);
    for (const l of SEED_LISTINGS) {
      expect(l.title).toContain("[DEMO]");
      expect(l.pricePaise).toBeGreaterThan(0);
    }
    for (const t of SEED_AGREEMENT_TEMPLATES) {
      expect(t.body_en).toContain("PLACEHOLDER:");
    }
  });
});
