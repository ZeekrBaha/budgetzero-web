import { describe, it, expect } from "vitest";
import { formatCurrency, sum } from "@/domain/money/money";

describe("money", () => {
  it("formats positive USD with thousands separator", () =>
    expect(formatCurrency(1234.5)).toBe("$1,234.50"));
  it("formats negative USD", () => expect(formatCurrency(-85.5)).toBe("-$85.50"));
  it("formats zero", () => expect(formatCurrency(0)).toBe("$0.00"));
  it("rounds to two decimals", () => expect(formatCurrency(1.005)).toBe("$1.01"));
  it("sum reduces amounts", () => expect(sum([1.1, 2.2, 3.3])).toBeCloseTo(6.6, 2));
  it("sum of empty is zero", () => expect(sum([])).toBe(0));
});
