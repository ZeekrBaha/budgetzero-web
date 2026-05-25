import { describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { useMockStore } from "@/data/mock/store";
import { AddCategoryDialog } from "@/features/budget/AddCategoryDialog";
import { act } from "@testing-library/react";

beforeEach(() => {
  useMockStore.getState().reset();
});

describe("AddCategoryDialog", () => {
  it("renders a trigger button", () => {
    render(
      <MemoryRouter>
        <AddCategoryDialog />
      </MemoryRouter>,
    );
    expect(screen.getByRole("button", { name: /add category/i })).toBeInTheDocument();
  });

  it("opens a dialog on click", async () => {
    render(
      <MemoryRouter>
        <AddCategoryDialog />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: /add category/i }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText(/category name/i)).toBeInTheDocument();
  });

  it("submitting creates a category in the store", async () => {
    render(
      <MemoryRouter>
        <AddCategoryDialog />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: /add category/i }));
    await userEvent.type(screen.getByLabelText(/category name/i), "Transport");
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }));
    expect(useMockStore.getState().categories[0].name).toBe("Transport");
  });

  it("dialog closes after submit", async () => {
    render(
      <MemoryRouter>
        <AddCategoryDialog />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: /add category/i }));
    await userEvent.type(screen.getByLabelText(/category name/i), "Rent");
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("empty name does not create a category", async () => {
    render(
      <MemoryRouter>
        <AddCategoryDialog />
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: /add category/i }));
    await userEvent.click(screen.getByRole("button", { name: /^add$/i }));
    expect(useMockStore.getState().categories).toHaveLength(0);
  });
});
