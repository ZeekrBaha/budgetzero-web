// Self-contained copy of the pure budget math for the Convex runtime.
// Mirrors src/domain (kept separate because Convex bundles only convex/).

export type TargetStatus = "met" | "underfunded" | "none";

export function monthDiff(a: string, b: string): number {
  const [ay, am] = a.split("-").map(Number);
  const [by, bm] = b.split("-").map(Number);
  return (by - ay) * 12 + (bm - am);
}

const ceilCents = (n: number): number => Math.ceil(n * 100) / 100;

export function computeTargetNeeded(
  category: {
    targetType?: string;
    targetAmount?: number;
    targetFrequency?: string;
    targetDate?: string;
  },
  assignedThisMonth: number,
  available: number,
  currentMonth: string,
): { needed: number; status: TargetStatus } {
  if (!category.targetType || !category.targetAmount) {
    return { needed: 0, status: "none" };
  }

  const freq = category.targetFrequency ?? "monthly";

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
