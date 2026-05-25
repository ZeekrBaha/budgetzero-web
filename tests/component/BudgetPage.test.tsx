import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { useMockStore } from "@/data/mock/store";
import { DEFAULT_SEED, EMPTY_SEED } from "@/data/mock/seed";
import { act } from "@testing-library/react";
import { BudgetPage } from "@/features/budget/BudgetPage";

function renderPage() {
  return render(
    <MemoryRouter>
      <BudgetPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  useMockStore.getState().reset();
});

describe("BudgetPage — empty state", () => {
  it("shows an empty state prompt when there are no categories", () => {
    act(() => useMockStore.getState().seed(EMPTY_SEED));
    renderPage();
    expect(screen.getByText(/no categories/i)).toBeInTheDocument();
  });
});

describe("BudgetPage — populated state", () => {
  beforeEach(() => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
  });

  it("renders the Ready to Assign amount", () => {
    renderPage();
    // income 5000 - assigned 2450 = 2550
    expect(screen.getByText(/ready to assign/i)).toBeInTheDocument();
    expect(screen.getByText(/\$2,550/)).toBeInTheDocument();
  });

  it("renders each category row", () => {
    renderPage();
    expect(screen.getByText("Groceries")).toBeInTheDocument();
    expect(screen.getByText("Rent")).toBeInTheDocument();
    expect(screen.getByText("Utilities")).toBeInTheDocument();
    expect(screen.getByText("Dining Out")).toBeInTheDocument();
    expect(screen.getByText("Emergency Fund")).toBeInTheDocument();
  });

  it("shows assigned, activity, and available columns for a category", () => {
    renderPage();
    const row = screen.getByTestId("category-row-cat-rent");
    expect(within(row).getByText(/assigned/i)).toBeInTheDocument();
    expect(within(row).getByText(/\$1,500/)).toBeInTheDocument();
  });
});

describe("BudgetPage — month navigation", () => {
  it("shows month navigation controls", () => {
    renderPage();
    expect(screen.getByRole("button", { name: /previous month/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next month/i })).toBeInTheDocument();
  });

  it("navigates to previous month on click", async () => {
    act(() => useMockStore.getState().seed({ ...DEFAULT_SEED, currentMonth: "2026-05" }));
    renderPage();
    const prev = screen.getByRole("button", { name: /previous month/i });
    await userEvent.click(prev);
    expect(screen.getByText(/april 2026/i)).toBeInTheDocument();
  });
});
