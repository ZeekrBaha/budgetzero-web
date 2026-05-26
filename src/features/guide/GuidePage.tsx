import { PageHeader } from "@/shared/ui/PageHeader";

const STEPS = [
  {
    step: "1",
    title: "Add Income",
    body: "Record every paycheck as an income transaction so BudgetZero knows how much you have to work with.",
  },
  {
    step: "2",
    title: "Create Categories",
    body: "Group your spending into categories — Rent, Groceries, Dining Out, etc.",
  },
  {
    step: "3",
    title: "Assign Money",
    body: "Give every dollar a job. Assign your income to categories until your Ready to Assign balance is $0.",
  },
  {
    step: "4",
    title: "Track Spending",
    body: "Log expenses as transactions. Your Available balance for each category updates automatically.",
  },
  {
    step: "5",
    title: "Set Targets",
    body: "Set monthly spending limits or savings goals on categories to guide your decisions.",
  },
];

export function GuidePage() {
  return (
    <div className="flex flex-col px-6 py-4">
      <PageHeader
        title="Guide"
        description="Learn how zero-based budgeting works in BudgetZero."
      />
      <ol className="space-y-4">
        {STEPS.map(({ step, title, body }) => (
          <li
            key={step}
            aria-label={`${step} ${title}`}
            data-testid={`guide-step-${step}`}
            className="flex gap-4 rounded-lg bg-card p-5 ring-1 ring-border"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {step}
            </span>
            <div>
              <h3 className="font-semibold text-foreground">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
