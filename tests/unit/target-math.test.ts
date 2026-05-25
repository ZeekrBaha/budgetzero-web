import { describe, it, expect } from "vitest";
import { computeTargetNeeded } from "@/domain/targets/target-math";

describe("computeTargetNeeded", () => {
  it("returns none when no target is set", () =>
    expect(computeTargetNeeded({}, 0, 0, "2026-05")).toEqual({ needed: 0, status: "none" }));

  it("monthly_spending underfunded compares against assigned this month", () =>
    expect(
      computeTargetNeeded(
        { targetType: "monthly_spending", targetAmount: 400, targetFrequency: "monthly" },
        100,
        0,
        "2026-05",
      ),
    ).toEqual({ needed: 300, status: "underfunded" }));

  it("monthly_spending met when fully assigned", () =>
    expect(
      computeTargetNeeded(
        { targetType: "monthly_spending", targetAmount: 400, targetFrequency: "monthly" },
        400,
        0,
        "2026-05",
      ),
    ).toEqual({ needed: 0, status: "met" }));

  it("monthly_savings compares against available balance", () =>
    expect(
      computeTargetNeeded(
        { targetType: "monthly_savings", targetAmount: 500, targetFrequency: "monthly" },
        0,
        200,
        "2026-05",
      ),
    ).toEqual({ needed: 300, status: "underfunded" }));

  it("yearly frequency divides by 12 (ceil to cents)", () =>
    expect(
      computeTargetNeeded(
        { targetType: "monthly_spending", targetAmount: 1200, targetFrequency: "yearly" },
        0,
        0,
        "2026-05",
      ).needed,
    ).toBe(100));

  it("custom_date spreads the shortfall over months remaining (inclusive)", () => {
    const r = computeTargetNeeded(
      {
        targetType: "balance_by_date",
        targetAmount: 1000,
        targetFrequency: "custom_date",
        targetDate: "2026-09",
      },
      0,
      0,
      "2026-05",
    );
    expect(r.needed).toBe(200); // 1000 spread over May..Sep = 5 months
    expect(r.status).toBe("underfunded");
  });
});
