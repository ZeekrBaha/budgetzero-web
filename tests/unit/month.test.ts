import { describe, it, expect } from "vitest";
import { monthDiff, addMonths, isMonthLte, currentMonth } from "@/domain/money/month";

describe("month", () => {
  it("monthDiff counts months forward", () => expect(monthDiff("2026-01", "2026-05")).toBe(4));
  it("monthDiff counts months backward", () => expect(monthDiff("2026-05", "2026-01")).toBe(-4));
  it("monthDiff across years", () => expect(monthDiff("2025-11", "2026-02")).toBe(3));
  it("addMonths wraps forward over year", () => expect(addMonths("2026-11", 2)).toBe("2027-01"));
  it("addMonths backward over year", () => expect(addMonths("2026-01", -1)).toBe("2025-12"));
  it("addMonths zero is identity", () => expect(addMonths("2026-05", 0)).toBe("2026-05"));
  it("isMonthLte true when earlier or equal", () => {
    expect(isMonthLte("2026-03", "2026-05")).toBe(true);
    expect(isMonthLte("2026-05", "2026-05")).toBe(true);
  });
  it("isMonthLte false when later", () => expect(isMonthLte("2026-06", "2026-05")).toBe(false));
  it("currentMonth has YYYY-MM shape", () =>
    expect(currentMonth()).toMatch(/^\d{4}-(0[1-9]|1[0-2])$/));
});
