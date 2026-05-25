import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "@/shared/ui/Badge";
import { AmountDisplay } from "@/shared/ui/AmountDisplay";
import { Spinner } from "@/shared/ui/Spinner";
import { Textarea } from "@/shared/ui/Textarea";

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>Met</Badge>);
    expect(screen.getByText("Met")).toBeInTheDocument();
  });

  it("applies success variant classes", () => {
    render(<Badge variant="success">Target met</Badge>);
    expect(screen.getByText("Target met")).toHaveClass("bg-green-100");
  });

  it("applies destructive variant classes", () => {
    render(<Badge variant="destructive">Overspent</Badge>);
    expect(screen.getByText("Overspent")).toHaveClass("bg-destructive/10");
  });
});

describe("AmountDisplay", () => {
  it("formats positive amount in green", () => {
    render(<AmountDisplay amount={1500} />);
    const el = screen.getByText("$1,500.00");
    expect(el).toHaveClass("text-green-600");
  });

  it("formats negative amount in destructive", () => {
    render(<AmountDisplay amount={-320.5} />);
    const el = screen.getByText("-$320.50");
    expect(el).toHaveClass("text-destructive");
  });

  it("renders without color when colored=false", () => {
    render(<AmountDisplay amount={-100} colored={false} />);
    const el = screen.getByText("-$100.00");
    expect(el).not.toHaveClass("text-destructive");
    expect(el).not.toHaveClass("text-green-600");
  });

  it("renders a prefix", () => {
    render(<AmountDisplay amount={500} prefix="Balance: " />);
    expect(screen.getByText("Balance: $500.00")).toBeInTheDocument();
  });
});

describe("Spinner", () => {
  it("has a loading role", () => {
    render(<Spinner />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("has accessible label", () => {
    render(<Spinner />);
    expect(screen.getByLabelText("Loading")).toBeInTheDocument();
  });
});

describe("Textarea", () => {
  it("renders with placeholder", () => {
    render(<Textarea placeholder="Enter notes…" />);
    expect(screen.getByPlaceholderText("Enter notes…")).toBeInTheDocument();
  });

  it("renders as a textarea element", () => {
    render(<Textarea />);
    expect(document.querySelector("textarea")).toBeInTheDocument();
  });
});
