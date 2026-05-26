import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useMockStore } from "@/data/mock/store";
import { ReportsPage } from "@/features/reports/ReportsPage";
import { DEFAULT_SEED } from "@/data/mock/seed";
import { act } from "@testing-library/react";

beforeEach(() => {
  useMockStore.getState().reset();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <ReportsPage />
    </MemoryRouter>,
  );
}

describe("ReportsPage — empty state", () => {
  it("shows empty state when no transactions", () => {
    renderPage();
    expect(screen.getByText(/no data yet/i)).toBeInTheDocument();
  });

  it("does not show category breakdown when empty", () => {
    renderPage();
    expect(screen.queryByText(/spending by category/i)).not.toBeInTheDocument();
  });
});

describe("ReportsPage — summary cards", () => {
  beforeEach(() => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
  });

  it("shows income card with correct total", () => {
    renderPage();
    const card = screen.getByTestId("report-income");
    expect(within(card).getByText("$5,000.00")).toBeInTheDocument();
  });

  it("shows spent card with correct total", () => {
    renderPage();
    const card = screen.getByTestId("report-spent");
    // 127.50 + 1500 + 95.40 + 45 = 1767.90
    expect(within(card).getByText("$1,767.90")).toBeInTheDocument();
  });

  it("shows net card with correct total", () => {
    renderPage();
    const card = screen.getByTestId("report-net");
    // 5000 - 1767.90 = 3232.10
    expect(within(card).getByText("$3,232.10")).toBeInTheDocument();
  });

  it("net is not red when positive", () => {
    renderPage();
    const card = screen.getByTestId("report-net");
    const amount = within(card).getByText("$3,232.10");
    expect(amount.className).not.toMatch(/destructive/);
  });
});

describe("ReportsPage — category breakdown", () => {
  beforeEach(() => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
  });

  it("shows spending by category heading", () => {
    renderPage();
    expect(screen.getByText(/spending by category/i)).toBeInTheDocument();
  });

  it("shows Rent row as top category", () => {
    renderPage();
    expect(screen.getByTestId("category-breakdown-cat-rent")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("category-breakdown-cat-rent")).getByText("$1,500.00"),
    ).toBeInTheDocument();
  });

  it("shows Groceries row", () => {
    renderPage();
    expect(screen.getByTestId("category-breakdown-cat-groceries")).toBeInTheDocument();
    expect(
      within(screen.getByTestId("category-breakdown-cat-groceries")).getByText("$127.50"),
    ).toBeInTheDocument();
  });

  it("shows Utilities row", () => {
    renderPage();
    expect(screen.getByTestId("category-breakdown-cat-utilities")).toBeInTheDocument();
  });

  it("shows Dining Out row", () => {
    renderPage();
    expect(screen.getByTestId("category-breakdown-cat-dining")).toBeInTheDocument();
  });

  it("shows percentage for Rent (~85%)", () => {
    renderPage();
    const rentRow = screen.getByTestId("category-breakdown-cat-rent");
    // 1500 / 1767.90 ≈ 84.8% → rounds to 85
    expect(within(rentRow).getByText(/85%/)).toBeInTheDocument();
  });

  it("categories with zero spend are not shown", () => {
    renderPage();
    // Emergency Fund has no transactions in DEFAULT_SEED
    expect(screen.queryByTestId("category-breakdown-cat-savings")).not.toBeInTheDocument();
  });

  it("rows are sorted by spent descending (Rent first)", () => {
    renderPage();
    const rows = screen.getAllByTestId(/^category-breakdown-/);
    expect(rows[0].dataset.testid).toBe("category-breakdown-cat-rent");
  });
});
