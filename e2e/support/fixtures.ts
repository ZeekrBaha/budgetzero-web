import type { SeedData } from "../../src/data/mock/seed";

export const DEFAULT_SEED: SeedData = {
  currentMonth: "2026-05",
  categories: [
    {
      id: "cat-groceries",
      name: "Groceries",
      sortOrder: 0,
      isHidden: false,
      targetType: "monthly_spending",
      targetAmount: 500,
      targetFrequency: "monthly",
    },
    { id: "cat-rent", name: "Rent", sortOrder: 1, isHidden: false },
    { id: "cat-dining", name: "Dining Out", sortOrder: 2, isHidden: false },
    {
      id: "cat-savings",
      name: "Emergency Fund",
      sortOrder: 3,
      isHidden: false,
      targetType: "monthly_savings",
      targetAmount: 1000,
      targetFrequency: "monthly",
    },
  ],
  categoryBudgets: [
    { id: "b-1", categoryId: "cat-groceries", month: "2026-05", assigned: 500 },
    { id: "b-2", categoryId: "cat-rent", month: "2026-05", assigned: 1500 },
    { id: "b-3", categoryId: "cat-dining", month: "2026-05", assigned: 200 },
    { id: "b-4", categoryId: "cat-savings", month: "2026-05", assigned: 100 },
  ],
  transactions: [
    {
      id: "tx-income-1",
      type: "income",
      month: "2026-05",
      description: "Paycheck",
      amount: 5000,
      date: "2026-05-01",
    },
    {
      id: "tx-groceries-1",
      type: "expense",
      categoryId: "cat-groceries",
      month: "2026-05",
      description: "Whole Foods",
      amount: 127.5,
      date: "2026-05-03",
    },
    {
      id: "tx-rent-1",
      type: "expense",
      categoryId: "cat-rent",
      month: "2026-05",
      description: "Monthly Rent",
      amount: 1500,
      date: "2026-05-01",
    },
    {
      id: "tx-dining-1",
      type: "expense",
      categoryId: "cat-dining",
      month: "2026-05",
      description: "Restaurant",
      amount: 45,
      date: "2026-05-07",
    },
  ],
};

export const EMPTY_SEED: SeedData = {
  currentMonth: "2026-05",
  categories: [],
  categoryBudgets: [],
  transactions: [],
};
