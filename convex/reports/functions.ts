import { query } from "../_generated/server";
import { v } from "convex/values";
import { requireUserId } from "../shared/auth";

const lte = (a: string, b: string): boolean => a <= b;

/** Monthly report: income/spending/net totals + per-category breakdown. */
export const getMonthlyReport = query({
  args: { month: v.string() },
  handler: async (ctx, { month }) => {
    const userId = await requireUserId(ctx);

    const [categories, budgets, transactions] = await Promise.all([
      ctx.db
        .query("categories")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("categoryBudgets")
        .withIndex("by_user_and_month", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("transactions")
        .withIndex("by_user_and_month", (q) => q.eq("userId", userId).eq("month", month))
        .collect(),
    ]);

    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const spending = transactions
      .filter((t) => t.type !== "income")
      .reduce((s, t) => s + t.amount, 0);

    const breakdown = categories
      .filter((c) => !c.isHidden)
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((cat) => {
        const assigned = budgets
          .filter((b) => b.categoryId === cat._id && b.month === month)
          .reduce((s, b) => s + b.assigned, 0);
        const cumulativeAssigned = budgets
          .filter((b) => b.categoryId === cat._id && lte(b.month, month))
          .reduce((s, b) => s + b.assigned, 0);
        const activity = transactions
          .filter((t) => t.categoryId === cat._id && t.type !== "income")
          .reduce((s, t) => s + t.amount, 0);
        return {
          categoryId: cat._id,
          name: cat.name,
          assigned,
          activity: -activity,
          available: cumulativeAssigned - activity,
          targetAmount: cat.targetAmount,
        };
      });

    return { month, income, spending, net: income - spending, breakdown };
  },
});
