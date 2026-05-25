import { describe, it, expect, beforeEach } from "vitest";
import { useMockStore } from "@/data/mock/store";

beforeEach(() => {
  useMockStore.getState().reset();
});

describe("mock store — categories", () => {
  it("starts empty", () => {
    expect(useMockStore.getState().categories).toHaveLength(0);
  });

  it("addCategory creates a category with an id", () => {
    const id = useMockStore.getState().addCategory({ name: "Groceries" });
    const cats = useMockStore.getState().categories;
    expect(cats).toHaveLength(1);
    expect(cats[0].id).toBe(id);
    expect(cats[0].name).toBe("Groceries");
  });

  it("updateCategory changes the name", () => {
    const id = useMockStore.getState().addCategory({ name: "Old" });
    useMockStore.getState().updateCategory(id, { name: "New" });
    expect(useMockStore.getState().categories[0].name).toBe("New");
  });

  it("deleteCategory removes it and its budgets", () => {
    const id = useMockStore.getState().addCategory({ name: "Food" });
    useMockStore.getState().setAssigned(id, "2026-05", 300);
    useMockStore.getState().deleteCategory(id);
    expect(useMockStore.getState().categories).toHaveLength(0);
    expect(useMockStore.getState().categoryBudgets).toHaveLength(0);
  });
});

describe("mock store — assigned", () => {
  it("setAssigned creates a categoryBudget", () => {
    const id = useMockStore.getState().addCategory({ name: "Rent" });
    useMockStore.getState().setAssigned(id, "2026-05", 1500);
    const budgets = useMockStore.getState().categoryBudgets;
    expect(budgets).toHaveLength(1);
    expect(budgets[0].assigned).toBe(1500);
  });

  it("setAssigned overwrites an existing budget for same month", () => {
    const id = useMockStore.getState().addCategory({ name: "Rent" });
    useMockStore.getState().setAssigned(id, "2026-05", 1500);
    useMockStore.getState().setAssigned(id, "2026-05", 1800);
    expect(useMockStore.getState().categoryBudgets).toHaveLength(1);
    expect(useMockStore.getState().categoryBudgets[0].assigned).toBe(1800);
  });
});

describe("mock store — transactions", () => {
  it("addTransaction stores the transaction", () => {
    const id = useMockStore.getState().addTransaction({
      type: "income",
      month: "2026-05",
      description: "Paycheck",
      amount: 5000,
      date: "2026-05-01",
    });
    const txs = useMockStore.getState().transactions;
    expect(txs).toHaveLength(1);
    expect(txs[0].id).toBe(id);
    expect(txs[0].amount).toBe(5000);
  });

  it("deleteTransaction removes it", () => {
    const id = useMockStore.getState().addTransaction({
      type: "expense",
      categoryId: "cat-1",
      month: "2026-05",
      description: "Groceries",
      amount: 80,
      date: "2026-05-02",
    });
    useMockStore.getState().deleteTransaction(id);
    expect(useMockStore.getState().transactions).toHaveLength(0);
  });
});

describe("mock store — seed / reset", () => {
  it("seed populates the store", () => {
    useMockStore.getState().seed({
      categories: [{ id: "c1", name: "Food", sortOrder: 0, isHidden: false }],
      transactions: [
        {
          id: "t1",
          type: "income",
          month: "2026-05",
          description: "Pay",
          amount: 4000,
          date: "2026-05-01",
        },
      ],
    });
    expect(useMockStore.getState().categories).toHaveLength(1);
    expect(useMockStore.getState().transactions).toHaveLength(1);
  });

  it("reset clears all data", () => {
    useMockStore.getState().addCategory({ name: "Test" });
    useMockStore.getState().reset();
    expect(useMockStore.getState().categories).toHaveLength(0);
    expect(useMockStore.getState().categoryBudgets).toHaveLength(0);
    expect(useMockStore.getState().transactions).toHaveLength(0);
  });
});
