import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { useMockStore } from "@/data/mock/store";
import { TargetEditor } from "@/features/budget/TargetEditor";
import { act } from "@testing-library/react";

const BASE_CAT = { id: "c1", name: "Groceries", sortOrder: 0, isHidden: false };

beforeEach(() => {
  useMockStore.getState().reset();
  act(() => useMockStore.getState().seed({ categories: [BASE_CAT] }));
});

function renderEditor() {
  return render(
    <MemoryRouter>
      <TargetEditor categoryId="c1" />
    </MemoryRouter>,
  );
}

describe("TargetEditor", () => {
  it("renders target type select", () => {
    renderEditor();
    expect(screen.getByLabelText(/target type/i)).toBeInTheDocument();
  });

  it("amount field hidden when type is none", () => {
    renderEditor();
    expect(screen.queryByLabelText(/target amount/i)).not.toBeInTheDocument();
  });

  it("shows amount field when monthly_spending selected", async () => {
    renderEditor();
    await userEvent.selectOptions(screen.getByLabelText(/target type/i), "monthly_spending");
    expect(screen.getByLabelText(/target amount/i)).toBeInTheDocument();
  });

  it("saves monthly_spending target", async () => {
    renderEditor();
    await userEvent.selectOptions(screen.getByLabelText(/target type/i), "monthly_spending");
    await userEvent.clear(screen.getByLabelText(/target amount/i));
    await userEvent.type(screen.getByLabelText(/target amount/i), "400");
    await userEvent.click(screen.getByRole("button", { name: /save target/i }));
    const cat = useMockStore.getState().categories[0];
    expect(cat.targetType).toBe("monthly_spending");
    expect(cat.targetAmount).toBe(400);
  });

  it("clears target when none selected and saved", async () => {
    // First set a target
    act(() =>
      useMockStore
        .getState()
        .updateCategory("c1", { targetType: "monthly_spending", targetAmount: 300 }),
    );
    renderEditor();
    await userEvent.selectOptions(screen.getByLabelText(/target type/i), "none");
    await userEvent.click(screen.getByRole("button", { name: /save target/i }));
    const cat = useMockStore.getState().categories[0];
    expect(cat.targetType).toBeUndefined();
    expect(cat.targetAmount).toBeUndefined();
  });
});
