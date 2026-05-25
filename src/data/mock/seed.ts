import type { Category, CategoryBudget, Transaction } from "@/domain/budget/budget-model";
import type { SeedData } from "./store";

export type { SeedData };

export const SEED_CATEGORIES: Omit<Category, "userId">[] = [
  {
    id: "cat-groceries",
    name: "Groceries",
    sortOrder: 0,
    isHidden: false,
    targetType: "monthly_spending",
    targetAmount: 500,
    targetFrequency: "monthly",
  },
  {
    id: "cat-rent",
    name: "Rent",
    sortOrder: 1,
    isHidden: false,
    targetType: "monthly_spending",
    targetAmount: 1500,
    targetFrequency: "monthly",
  },
  {
    id: "cat-utilities",
    name: "Utilities",
    sortOrder: 2,
    isHidden: false,
  },
  {
    id: "cat-dining",
    name: "Dining Out",
    sortOrder: 3,
    isHidden: false,
  },
  {
    id: "cat-savings",
    name: "Emergency Fund",
    sortOrder: 4,
    isHidden: false,
    targetType: "monthly_savings",
    targetAmount: 1000,
    targetFrequency: "monthly",
  },
];

export const SEED_BUDGETS: Omit<CategoryBudget, "userId">[] = [
  { id: "b-1", categoryId: "cat-groceries", month: "2026-05", assigned: 500 },
  { id: "b-2", categoryId: "cat-rent", month: "2026-05", assigned: 1500 },
  { id: "b-3", categoryId: "cat-utilities", month: "2026-05", assigned: 150 },
  { id: "b-4", categoryId: "cat-dining", month: "2026-05", assigned: 200 },
  { id: "b-5", categoryId: "cat-savings", month: "2026-05", assigned: 100 },
];

export const SEED_TRANSACTIONS: Omit<Transaction, "userId">[] = [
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
    id: "tx-utilities-1",
    type: "expense",
    categoryId: "cat-utilities",
    month: "2026-05",
    description: "Electric Bill",
    amount: 95.4,
    date: "2026-05-05",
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
];

/** Full populated month — use this in most tests. */
export const DEFAULT_SEED: SeedData = {
  categories: SEED_CATEGORIES,
  categoryBudgets: SEED_BUDGETS,
  transactions: SEED_TRANSACTIONS,
  currentMonth: "2026-05",
};

/** Empty state — nothing created yet. */
export const EMPTY_SEED: SeedData = {
  categories: [],
  categoryBudgets: [],
  transactions: [],
  currentMonth: "2026-05",
};
