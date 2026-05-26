import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useMockStore } from "@/data/mock/store";
import { PlanPage } from "@/features/plan/PlanPage";
import { DEFAULT_SEED, EMPTY_SEED } from "@/data/mock/seed";
import { act } from "@testing-library/react";

beforeEach(() => {
  useMockStore.getState().reset();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <PlanPage />
    </MemoryRouter>,
  );
}

describe("PlanPage — empty state", () => {
  it("shows empty state when no categories have targets", () => {
    act(() =>
      useMockStore.getState().seed({
        ...EMPTY_SEED,
        categories: [{ id: "c1", name: "Food", sortOrder: 0, isHidden: false }],
      }),
    );
    renderPage();
    expect(screen.getByText(/no targets set/i)).toBeInTheDocument();
  });
});

describe("PlanPage — targets list", () => {
  beforeEach(() => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
  });

  it("shows categories that have targets", () => {
    renderPage();
    // Groceries and Rent and Emergency Fund have targets in DEFAULT_SEED
    expect(screen.getByTestId("plan-row-cat-groceries")).toBeInTheDocument();
    expect(screen.getByTestId("plan-row-cat-rent")).toBeInTheDocument();
    expect(screen.getByTestId("plan-row-cat-savings")).toBeInTheDocument();
  });

  it("does not show categories without targets", () => {
    renderPage();
    // Utilities and Dining Out have no targets in DEFAULT_SEED
    expect(screen.queryByTestId("plan-row-cat-utilities")).not.toBeInTheDocument();
    expect(screen.queryByTestId("plan-row-cat-dining")).not.toBeInTheDocument();
  });

  it("shows Monthly Spending label for groceries", () => {
    renderPage();
    const row = screen.getByTestId("plan-row-cat-groceries");
    expect(within(row).getByText(/monthly spending/i)).toBeInTheDocument();
  });

  it("shows Monthly Savings label for emergency fund", () => {
    renderPage();
    const row = screen.getByTestId("plan-row-cat-savings");
    expect(within(row).getByText(/monthly savings/i)).toBeInTheDocument();
  });

  it("shows target amount for groceries ($500)", () => {
    renderPage();
    // Use the target cell directly — assigned column also shows $500.00
    expect(screen.getByTestId("plan-target-cat-groceries")).toHaveTextContent("$500.00");
  });

  it("shows On Track status for groceries (assigned = target)", () => {
    renderPage();
    // targetStatus = "met" → label "On Track"
    const row = screen.getByTestId("plan-row-cat-groceries");
    expect(within(row).getByText(/on track/i)).toBeInTheDocument();
  });

  it("shows Underfunded status for emergency fund (assigned < target)", () => {
    renderPage();
    // Emergency Fund: assigned=100, target=1000 → underfunded
    const row = screen.getByTestId("plan-row-cat-savings");
    expect(within(row).getByText(/underfunded/i)).toBeInTheDocument();
  });
});
