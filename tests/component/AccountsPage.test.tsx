import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AccountsPage } from "@/features/accounts/AccountsPage";

function renderPage() {
  return render(
    <MemoryRouter>
      <AccountsPage />
    </MemoryRouter>,
  );
}

describe("AccountsPage", () => {
  it("shows page heading", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: /^accounts$/i })).toBeInTheDocument();
  });

  it("shows coming soon message", () => {
    renderPage();
    expect(screen.getByText(/coming soon/i)).toBeInTheDocument();
  });

  it("shows no accounts connected message", () => {
    renderPage();
    expect(screen.getByText(/no accounts connected/i)).toBeInTheDocument();
  });
});
