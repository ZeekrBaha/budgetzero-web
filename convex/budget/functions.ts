import { query } from "../_generated/server";
import { v } from "convex/values";
import { requireUserId } from "../shared/auth";
import { computeTargetNeeded } from "../shared/budgetMath";

const lte = (a: string, b: string): boolean => a <= b;

/** Assemble the budget month view with YNAB-style cumulative rollover. */
export const getBudgetMonth = query({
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
        .withIndex("by_user_and_month", (q) => q.eq("userId", userId))
        .collect(),
    ]);

    const income = transactions.filter((t) => t.type === "income");
    const expenses = transactions.filter((t) => t.type !== "income");

    const totalIncome = income
      .filter((t) => lte(t.month, month))
      .reduce((s, t) => s + t.amount, 0);
    const totalAssigned = budgets
      .filter((b) => lte(b.month, month))
      .reduce((s, b) => s + b.assigned, 0);
    const readyToAssign = totalIncome - totalAssigned;

    const isVisible = (cat: (typeof categories)[number]): boolean => {
      if (!cat.isHidden) return true;
      if (cat.hiddenFromMonth) return lte(month, cat.hiddenFromMonth);
      return false;
    };

    const visible = categories
      .filter(isVisible)
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const categoryViews = visible.map((cat) => {
      const assigned = budgets
        .filter((b) => b.categoryId === cat._id && b.month === month)
        .reduce((s, b) => s + b.assigned, 0);
      const cumulativeAssigned = budgets
        .filter((b) => b.categoryId === cat._id && lte(b.month, month))
        .reduce((s, b) => s + b.assigned, 0);
      const cumulativeSpent = expenses
        .filter((t) => t.categoryId === cat._id && lte(t.month, month))
        .reduce((s, t) => s + t.amount, 0);
      const spentThisMonth = expenses
        .filter((t) => t.categoryId === cat._id && t.month === month)
        .reduce((s, t) => s + t.amount, 0);

      const available = cumulativeAssigned - cumulativeSpent;
      const { needed, status } = computeTargetNeeded(cat, assigned, available, month);

      return {
        categoryId: cat._id,
        name: cat.name,
        assigned,
        activity: -spentThisMonth,
        available,
        targetType: cat.targetType,
        targetAmount: cat.targetAmount,
        targetFrequency: cat.targetFrequency,
        targetDate: cat.targetDate,
        targetNeeded: needed,
        targetStatus: status,
        isCreditCardPayment: cat.isCreditCardPayment,
      };
    });

    const archivedCategories = categories
      .filter((c) => !isVisible(c))
      .map((c) => ({ categoryId: c._id, name: c.name }));

    return { month, readyToAssign, categories: categoryViews, archivedCategories };
  },
});
