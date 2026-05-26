import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { useMockStore } from "@/data/mock/store";
import { TransactionsPage } from "@/features/transactions/TransactionsPage";
import { DEFAULT_SEED } from "@/data/mock/seed";
import { act } from "@testing-library/react";

beforeEach(() => {
  useMockStore.getState().reset();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <TransactionsPage />
    </MemoryRouter>,
  );
}

describe("TransactionsPage — populated", () => {
  beforeEach(() => {
    act(() => useMockStore.getState().seed(DEFAULT_SEED));
  });

  it("shows income row description", () => {
    renderPage();
    expect(screen.getByText("Paycheck")).toBeInTheDocument();
  });

  it("shows expense row description", () => {
    renderPage();
    expect(screen.getByText("Whole Foods")).toBeInTheDocument();
  });

  it("income shows + sign", () => {
    renderPage();
    const incomeRow = screen.getByTestId("transaction-row-tx-income-1");
    expect(within(incomeRow).getByText(/\+/)).toBeInTheDocument();
  });

  it("each row has a delete button", () => {
    renderPage();
    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    expect(deleteButtons.length).toBe(DEFAULT_SEED.transactions!.length);
  });

  it("delete button removes the transaction", async () => {
    renderPage();
    const initial = useMockStore.getState().transactions.length;
    await userEvent.click(screen.getAllByRole("button", { name: /delete/i })[0]);
    expect(useMockStore.getState().transactions.length).toBe(initial - 1);
  });
});

describe("TransactionsPage — add income form", () => {
  it("shows Add Income button", () => {
    renderPage();
    expect(screen.getByRole("button", { name: /add income/i })).toBeInTheDocument();
  });

  it("clicking Add Income opens the form", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: /add income/i }));
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
  });

  it("submitting income form adds it to the store", async () => {
    act(() => useMockStore.getState().seed({ currentMonth: "2026-05" }));
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: /add income/i }));
    await userEvent.type(screen.getByLabelText(/description/i), "Freelance");
    await userEvent.clear(screen.getByLabelText(/amount/i));
    await userEvent.type(screen.getByLabelText(/amount/i), "800");
    await userEvent.click(screen.getByRole("button", { name: /^add/i }));
    const txs = useMockStore.getState().transactions;
    expect(txs).toHaveLength(1);
    expect(txs[0].type).toBe("income");
    expect(txs[0].amount).toBe(800);
    expect(txs[0].description).toBe("Freelance");
  });
});

describe("TransactionsPage — add expense form", () => {
  beforeEach(() => {
    act(() =>
      useMockStore.getState().seed({
        currentMonth: "2026-05",
        categories: [{ id: "c1", name: "Groceries", sortOrder: 0, isHidden: false }],
      }),
    );
  });

  it("shows Add Expense button", () => {
    renderPage();
    expect(screen.getByRole("button", { name: /add expense/i })).toBeInTheDocument();
  });

  it("submitting expense form adds it to the store", async () => {
    renderPage();
    await userEvent.click(screen.getByRole("button", { name: /add expense/i }));
    await userEvent.type(screen.getByLabelText(/description/i), "Whole Foods");
    await userEvent.clear(screen.getByLabelText(/amount/i));
    await userEvent.type(screen.getByLabelText(/amount/i), "127.50");
    await userEvent.click(screen.getByRole("button", { name: /^add/i }));
    const txs = useMockStore.getState().transactions;
    expect(txs).toHaveLength(1);
    expect(txs[0].type).toBe("expense");
    expect(txs[0].amount).toBe(127.5);
  });
});
