import type { Month } from "@/domain/money/month";
import { monthDiff } from "@/domain/money/month";

export type TargetType = "monthly_spending" | "monthly_savings" | "balance_by_date";
export type TargetFrequency = "monthly" | "yearly" | "custom_date";
export type TargetStatus = "met" | "underfunded" | "none";

export interface TargetInput {
  targetType?: TargetType;
  targetAmount?: number;
  targetFrequency?: TargetFrequency;
  targetDate?: Month;
}

const ceilCents = (n: number): number => Math.ceil(n * 100) / 100;

/**
 * Compute how much more a category needs this month to stay on target, plus a
 * status. Ported from the reference app's budget math.
 *
 * - `monthly_spending` compares the monthly need against what is assigned this
 *   month; `monthly_savings` / `balance_by_date` compare against the available
 *   balance.
 * - `frequency` sets the horizon: monthly (as-is), yearly (÷12), or custom_date
 *   (spread the shortfall over the months remaining, inclusive).
 */
export function computeTargetNeeded(
  category: TargetInput,
  assignedThisMonth: number,
  available: number,
  currentMonth: Month,
): { needed: number; status: TargetStatus } {
  if (!category.targetType || !category.targetAmount) {
    return { needed: 0, status: "none" };
  }

  const freq: TargetFrequency = category.targetFrequency ?? "monthly";

  // Per-month target amount based on frequency.
  let monthlyTarget: number;
  if (freq === "yearly") {
    monthlyTarget = ceilCents(category.targetAmount / 12);
  } else if (freq === "custom_date" && category.targetDate) {
    const monthsRemaining = Math.max(1, monthDiff(currentMonth, category.targetDate) + 1);
    const shortfall = Math.max(0, category.targetAmount - available);
    monthlyTarget = ceilCents(shortfall / monthsRemaining);
  } else {
    monthlyTarget = category.targetAmount;
  }

  const needed =
    category.targetType === "monthly_spending"
      ? freq === "custom_date"
        ? monthlyTarget
        : Math.max(0, monthlyTarget - assignedThisMonth)
      : (() => {
          // monthly_savings | balance_by_date — measured against available balance.
          if (freq === "custom_date") return monthlyTarget;
          if (freq === "yearly") {
            const shortfall = Math.max(0, category.targetAmount - available);
            return ceilCents(shortfall / 12);
          }
          return Math.max(0, monthlyTarget - available);
        })();

  const status: TargetStatus = needed <= 0 ? "met" : "underfunded";
  return { needed, status };
}
