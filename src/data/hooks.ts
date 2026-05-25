import { useMockStore, type MockStore } from "./mock/store";
import { calculateBudgetMonth } from "@/domain/budget/budget-calculations";
import type { BudgetMonthView, Transaction } from "@/domain/budget/budget-model";
import type { Month } from "@/domain/money/month";

// ── Month navigation ──────────────────────────────────────────────────────────

export function useCurrentMonth(): Month {
  return useMockStore((s) => s.currentMonth);
}

export function useSetCurrentMonth(): (month: Month) => void {
  return useMockStore((s) => s.setCurrentMonth);
}

// ── Budget ────────────────────────────────────────────────────────────────────

export function useBudgetMonth(month: Month): BudgetMonthView {
  // Select stable array references; compute outside the selector to avoid infinite loops
  // when the derived object reference changes on every render.
  const categories = useMockStore((s) => s.categories);
  const budgets = useMockStore((s) => s.categoryBudgets);
  const transactions = useMockStore((s) => s.transactions);
  return calculateBudgetMonth({ month, categories, budgets, transactions });
}

export function useSetAssigned(): (categoryId: string, month: Month, amount: number) => void {
  return useMockStore((s) => s.setAssigned);
}

export function useAddCategory(): (input: { name: string; sortOrder?: number }) => string {
  return useMockStore((s) => s.addCategory);
}

export function useUpdateCategory(): MockStore["updateCategory"] {
  return useMockStore((s) => s.updateCategory);
}

export function useDeleteCategory(): (id: string) => void {
  return useMockStore((s) => s.deleteCategory);
}

// ── Transactions ──────────────────────────────────────────────────────────────

export function useTransactions(month?: Month): Transaction[] {
  const all = useMockStore((s) => s.transactions);
  return month ? all.filter((t) => t.month === month) : all;
}

export function useAddTransaction(): (input: Omit<Transaction, "id" | "userId">) => string {
  return useMockStore((s) => s.addTransaction);
}

export function useUpdateTransaction(): (
  id: string,
  updates: Partial<Omit<Transaction, "id" | "userId">>,
) => void {
  return useMockStore((s) => s.updateTransaction);
}

export function useDeleteTransaction(): (id: string) => void {
  return useMockStore((s) => s.deleteTransaction);
}

// ── Auth — always authenticated in mock mode ──────────────────────────────────

export function useAuthState(): { isLoaded: boolean; isAuthenticated: boolean } {
  return { isLoaded: true, isAuthenticated: true };
}
