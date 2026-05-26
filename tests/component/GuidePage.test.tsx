import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { GuidePage } from "@/features/guide/GuidePage";

function renderPage() {
  return render(
    <MemoryRouter>
      <GuidePage />
    </MemoryRouter>,
  );
}

describe("GuidePage", () => {
  it("renders all 5 steps", () => {
    renderPage();
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByTestId(`guide-step-${i}`)).toBeInTheDocument();
    }
  });

  it("step 1 is Add Income", () => {
    renderPage();
    expect(within(screen.getByTestId("guide-step-1")).getByText(/add income/i)).toBeInTheDocument();
  });

  it("step 3 is Assign Money", () => {
    renderPage();
    expect(within(screen.getByTestId("guide-step-3")).getByText(/assign money/i)).toBeInTheDocument();
  });

  it("step 5 is Set Targets", () => {
    renderPage();
    expect(within(screen.getByTestId("guide-step-5")).getByText(/set targets/i)).toBeInTheDocument();
  });

  it("shows page heading", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: /guide/i })).toBeInTheDocument();
  });
});
