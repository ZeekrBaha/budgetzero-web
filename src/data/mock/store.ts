import { create } from "zustand";
import type { Category, CategoryBudget, Transaction } from "@/domain/budget/budget-model";
import { currentMonth } from "@/domain/money/month";
import { logger } from "@/shared/lib/logger";

let idCounter = 1;
function nextId(): string {
  return `mock-${String(idCounter++)}`;
}

export interface SeedData {
  categories?: Omit<Category, "userId">[];
  categoryBudgets?: Omit<CategoryBudget, "userId">[];
  transactions?: Omit<Transaction, "userId">[];
  currentMonth?: string;
}

export interface MockStore {
  categories: Category[];
  categoryBudgets: CategoryBudget[];
  transactions: Transaction[];
  currentMonth: string;

  setCurrentMonth: (month: string) => void;

  addCategory: (input: { name: string; sortOrder?: number }) => string;
  updateCategory: (id: string, updates: Partial<Omit<Category, "id" | "userId">>) => void;
  deleteCategory: (id: string) => void;

  setAssigned: (categoryId: string, month: string, amount: number) => void;

  addTransaction: (
    input: Omit<Transaction, "id" | "userId">,
  ) => string;
  updateTransaction: (
    id: string,
    updates: Partial<Omit<Transaction, "id" | "userId">>,
  ) => void;
  deleteTransaction: (id: string) => void;

  reset: () => void;
  seed: (data: SeedData) => void;
}

const initialState = () => ({
  categories: [] as Category[],
  categoryBudgets: [] as CategoryBudget[],
  transactions: [] as Transaction[],
  currentMonth: currentMonth(),
});

export const useMockStore = create<MockStore>((set, get) => ({
  ...initialState(),

  setCurrentMonth: (month) => set({ currentMonth: month }),

  addCategory: ({ name, sortOrder }) => {
    const id = nextId();
    const cat: Category = {
      id,
      userId: "mock-user",
      name,
      sortOrder: sortOrder ?? get().categories.length,
      isHidden: false,
    };
    set((s) => ({ categories: [...s.categories, cat] }));
    logger.debug("[store] category:add", name, id);
    return id;
  },

  updateCategory: (id, updates) => {
    logger.debug("[store] category:update", id, updates);
    set((s) => ({
      categories: s.categories.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  },

  deleteCategory: (id) => {
    logger.debug("[store] category:delete", id);
    set((s) => ({
      categories: s.categories.filter((c) => c.id !== id),
      categoryBudgets: s.categoryBudgets.filter((b) => b.categoryId !== id),
    }));
  },

  setAssigned: (categoryId, month, amount) =>
    set((s) => {
      const idx = s.categoryBudgets.findIndex(
        (b) => b.categoryId === categoryId && b.month === month,
      );
      if (idx >= 0) {
        const updated = [...s.categoryBudgets];
        updated[idx] = { ...updated[idx], assigned: amount };
        return { categoryBudgets: updated };
      }
      const newBudget: CategoryBudget = {
        id: nextId(),
        userId: "mock-user",
        categoryId,
        month,
        assigned: amount,
      };
      return { categoryBudgets: [...s.categoryBudgets, newBudget] };
    }),

  addTransaction: (input) => {
    const id = nextId();
    const tx: Transaction = { id, userId: "mock-user", ...input };
    set((s) => ({ transactions: [...s.transactions, tx] }));
    logger.debug("[store] transaction:add", input.description, input.amount, id);
    return id;
  },

  updateTransaction: (id, updates) => {
    logger.debug("[store] transaction:update", id, updates);
    set((s) => ({
      transactions: s.transactions.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  },

  deleteTransaction: (id) => {
    logger.debug("[store] transaction:delete", id);
    set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) }));
  },

  reset: () => {
    idCounter = 1;
    set(initialState());
  },

  seed: (data) => {
    idCounter = 1000;
    set((s) => ({
      categories:
        data.categories?.map((c) => ({ userId: "mock-user", ...c })) ?? s.categories,
      categoryBudgets:
        data.categoryBudgets?.map((b) => ({ userId: "mock-user", ...b })) ??
        s.categoryBudgets,
      transactions:
        data.transactions?.map((t) => ({ userId: "mock-user", ...t })) ?? s.transactions,
      currentMonth: data.currentMonth ?? s.currentMonth,
    }));
  },
}));

// Expose on window for Playwright E2E seed access
if (typeof window !== "undefined") {
  (window as Window & { __store?: unknown }).__store = {
    seed: (data: SeedData) => useMockStore.getState().seed(data),
    reset: () => useMockStore.getState().reset(),
    getState: () => useMockStore.getState(),
  };
}
