import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useMockStore } from "@/data/mock/store";
import { DEFAULT_SEED } from "@/data/mock/seed";
import {
  useCurrentMonth,
  useSetCurrentMonth,
  useBudgetMonth,
  useTransactions,
  useAuthState,
  useAddCategory,
  useSetAssigned,
  useDeleteCategory,
  useAddTransaction,
  useDeleteTransaction,
} from "@/data/hooks";

beforeEach(() => {
  useMockStore.getState().reset();
});

describe("useAuthState", () => {
  it("is always loaded and authenticated", () => {
    const { result } = renderHook(() => useAuthState());
    expect(result.current.isLoaded).toBe(true);
    expect(result.current.isAuthenticated).toBe(true);
  });
});

describe("useCurrentMonth / useSetCurrentMonth", () => {
  it("defaults to a current month string", () => {
    const { result } = renderHook(() => useCurrentMonth());
    expect(result.current).toMatch(/^\d{4}-\d{2}$/);
  });

  it("updates when set", () => {
    const { result } = renderHook(() => ({
      month: useCurrentMonth(),
      setMonth: useSetCurrentMonth(),
    }));
    act(() => result.current.setMonth("2026-01"));
    expect(result.current.month).toBe("2026-01");
  });
});

describe("useBudgetMonth", () => {
  it("returns an empty budget when store is empty", () => {
    const { result } = renderHook(() => useBudgetMonth("2026-05"));
    expect(result.current.categories).toHaveLength(0);
    expect(result.current.readyToAssign).toBe(0);
  });

  it("computes readyToAssign from seeded data", () => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
    const { result } = renderHook(() => useBudgetMonth("2026-05"));
    // income = 5000, assigned = 500+1500+150+200+100 = 2450
    expect(result.current.readyToAssign).toBeCloseTo(5000 - 2450);
  });

  it("includes all visible categories", () => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
    const { result } = renderHook(() => useBudgetMonth("2026-05"));
    expect(result.current.categories).toHaveLength(DEFAULT_SEED.categories!.length);
  });
});

describe("useTransactions", () => {
  it("returns all transactions when no month filter", () => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
    const { result } = renderHook(() => useTransactions());
    expect(result.current).toHaveLength(DEFAULT_SEED.transactions!.length);
  });

  it("filters by month", () => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
    const { result } = renderHook(() => useTransactions("2026-04"));
    expect(result.current).toHaveLength(0);
  });
});

describe("mutations via hooks", () => {
  it("useAddCategory + useDeleteCategory round-trip", () => {
    const { result } = renderHook(() => ({
      add: useAddCategory(),
      del: useDeleteCategory(),
    }));

    let id!: string;
    act(() => {
      id = result.current.add({ name: "Transport" });
    });
    expect(useMockStore.getState().categories).toHaveLength(1);

    act(() => result.current.del(id));
    expect(useMockStore.getState().categories).toHaveLength(0);
  });

  it("useSetAssigned creates and updates a budget row", () => {
    act(() => useMockStore.getState().addCategory({ name: "Food" }));
    const catId = useMockStore.getState().categories[0].id;

    const { result } = renderHook(() => useSetAssigned());
    act(() => result.current(catId, "2026-05", 300));
    expect(useMockStore.getState().categoryBudgets[0].assigned).toBe(300);

    act(() => result.current(catId, "2026-05", 400));
    expect(useMockStore.getState().categoryBudgets).toHaveLength(1);
    expect(useMockStore.getState().categoryBudgets[0].assigned).toBe(400);
  });

  it("useAddTransaction + useDeleteTransaction round-trip", () => {
    const { result } = renderHook(() => ({
      add: useAddTransaction(),
      del: useDeleteTransaction(),
    }));

    let id!: string;
    act(() => {
      id = result.current.add({
        type: "income",
        month: "2026-05",
        description: "Salary",
        amount: 4000,
        date: "2026-05-01",
      });
    });
    expect(useMockStore.getState().transactions).toHaveLength(1);

    act(() => result.current.del(id));
    expect(useMockStore.getState().transactions).toHaveLength(0);
  });
});
