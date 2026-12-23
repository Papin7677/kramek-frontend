import { describe, expect, it } from "vitest";
import { formatCzk, formatDeadline, kusu, pricePer100g } from "./format";

// Czech formatting uses non-breaking spaces; normalise them for the comparison.
const plain = (s: string) => s.replace(/\s/g, " ");

describe("format", () => {
  it("formats haléře as Czech crowns and drops ,00", () => {
    expect(plain(formatCzk(28900))).toBe("289 Kč");
    expect(plain(formatCzk(189000))).toBe("1 890 Kč");
    expect(plain(formatCzk(11560))).toBe("115,60 Kč");
  });
  it("computes the price per 100 g", () => {
    expect(plain(pricePer100g(28900, 250))).toBe("115,60 Kč");
    expect(plain(pricePer100g(99900, 1000))).toBe("99,90 Kč");
  });
  it("declines pieces the Czech way", () => {
    expect([1, 3, 5].map(kusu)).toEqual(["Poslední kus", "Poslední 3 kusy", "Posledních 5 kusů"]);
  });
  it("shows deadlines in Prague time", () => {
    expect(plain(formatDeadline("2026-12-28T09:30:00Z"))).toMatch(/^28\. prosince .*10:30$/);
  });
});
