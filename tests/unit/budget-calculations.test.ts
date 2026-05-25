import { describe, it, expect } from "vitest";
import { calculateBudgetMonth } from "@/domain/budget/budget-calculations";
import type { Category, CategoryBudget, Transaction } from "@/domain/budget/budget-model";

const cat = (id: string, over: Partial<Category> = {}): Category => ({
  id,
  userId: "u",
  name: id,
  sortOrder: 0,
  isHidden: false,
  ...over,
});
const bud = (categoryId: string, month: string, assigned: number): CategoryBudget => ({
  id: `${categoryId}-${month}`,
  userId: "u",
  categoryId,
  month,
  assigned,
});
let n = 0;
const txn = (over: Partial<Transaction>): Transaction => ({
  id: `t${n++}`,
  userId: "u",
  type: "expense",
  month: "2026-05",
  description: "",
  amount: 0,
  date: "2026-05-01",
  ...over,
});

describe("calculateBudgetMonth", () => {
  it("readyToAssign = cumulative income - cumulative assigned", () => {
    const view = calculateBudgetMonth({
      month: "2026-05",
      categories: [cat("Groceries")],
      budgets: [bud("Groceries", "2026-05", 500)],
      transactions: [txn({ type: "income", amount: 3000, categoryId: undefined })],
    });
    expect(view.readyToAssign).toBe(2500);
  });

  it("income only counts months <= selected", () => {
    const view = calculateBudgetMonth({
      month: "2026-05",
      categories: [],
      budgets: [],
      transactions: [
        txn({ type: "income", amount: 1000, month: "2026-04", categoryId: undefined }),
        txn({ type: "income", amount: 500, month: "2026-06", categoryId: undefined }),
      ],
    });
    expect(view.readyToAssign).toBe(1000);
  });

  it("activity is this-month expenses, shown negative", () => {
    const view = calculateBudgetMonth({
      month: "2026-05",
      categories: [cat("G")],
      budgets: [bud("G", "2026-05", 500)],
      transactions: [txn({ categoryId: "G", amount: 85.5 }), txn({ categoryId: "G", amount: 14.5 })],
    });
    expect(view.categories[0].activity).toBe(-100);
  });

  it("available uses cumulative rollover; assigned is this-month only", () => {
    const view = calculateBudgetMonth({
      month: "2026-05",
      categories: [cat("G")],
      budgets: [bud("G", "2026-04", 100), bud("G", "2026-05", 100)],
      transactions: [txn({ categoryId: "G", amount: 50, month: "2026-04" })],
    });
    expect(view.categories[0].available).toBe(150); // (100+100) - 50
    expect(view.categories[0].assigned).toBe(100); // this month only
  });

  it("hidden categories are excluded when they have no relevant activity", () => {
    const view = calculateBudgetMonth({
      month: "2026-05",
      categories: [cat("H", { isHidden: true })],
      budgets: [],
      transactions: [],
    });
    expect(view.categories).toHaveLength(0);
  });

  it("computes target status per category", () => {
    const view = calculateBudgetMonth({
      month: "2026-05",
      categories: [
        cat("G", { targetType: "monthly_spending", targetAmount: 400, targetFrequency: "monthly" }),
      ],
      budgets: [bud("G", "2026-05", 500)],
      transactions: [],
    });
    expect(view.categories[0].targetStatus).toBe("met");
    expect(view.categories[0].targetNeeded).toBe(0);
  });

  it("empty inputs produce a zeroed view", () => {
    const view = calculateBudgetMonth({
      month: "2026-05",
      categories: [],
      budgets: [],
      transactions: [],
    });
    expect(view).toMatchObject({ month: "2026-05", readyToAssign: 0, categories: [] });
  });
});
