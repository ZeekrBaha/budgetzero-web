import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Layout } from "@/app/layout/Layout";

function renderLayout(initialPath = "/") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Layout>
        <div data-testid="outlet-content">page content</div>
      </Layout>
    </MemoryRouter>,
  );
}

describe("Layout — sidebar navigation", () => {
  it("renders all primary nav links", () => {
    renderLayout();
    // Both sidebar and mobile nav render links — just assert at least one exists per route
    expect(screen.getAllByRole("link", { name: /budget/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /transactions/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /accounts/i }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("link", { name: /reports/i }).length).toBeGreaterThan(0);
  });

  it("renders the outlet content", () => {
    renderLayout();
    expect(screen.getByTestId("outlet-content")).toBeInTheDocument();
  });

  it("Budget link points to /", () => {
    renderLayout();
    const links = screen.getAllByRole("link", { name: /budget/i });
    expect(links[0]).toHaveAttribute("href", "/");
  });

  it("Transactions link points to /transactions", () => {
    renderLayout();
    const links = screen.getAllByRole("link", { name: /transactions/i });
    expect(links[0]).toHaveAttribute("href", "/transactions");
  });
});
