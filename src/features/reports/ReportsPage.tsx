import { PageHeader } from "@/shared/ui/PageHeader";
import { EmptyState } from "@/shared/ui/EmptyState";
import { useCurrentMonth, useTransactions } from "@/data/hooks";
import { useMockStore } from "@/data/mock/store";
import { formatCurrency } from "@/domain/money/money";
import { BarChart2 } from "lucide-react";

export function ReportsPage() {
  const month = useCurrentMonth();
  const transactions = useTransactions(month);
  const categories = useMockStore((s) => s.categories);

  const expenses = transactions.filter((t) => t.type === "expense");
  const income = transactions.filter((t) => t.type === "income");
  const totalIncome = income.reduce((acc, t) => acc + t.amount, 0);
  const totalSpent = expenses.reduce((acc, t) => acc + t.amount, 0);
  const net = totalIncome - totalSpent;

  const breakdown = categories
    .map((cat) => ({
      id: cat.id,
      name: cat.name,
      spent: expenses
        .filter((t) => t.categoryId === cat.id)
        .reduce((acc, t) => acc + t.amount, 0),
    }))
    .filter((row) => row.spent > 0)
    .sort((a, b) => b.spent - a.spent);

  return (
    <div className="flex flex-col px-6 py-4">
      <PageHeader title="Reports" />

      {transactions.length === 0 ? (
        <EmptyState
          icon={<BarChart2 size={32} />}
          title="No data yet"
          description="Add transactions to see your spending reports."
        />
      ) : (
        <div className="space-y-6">
          {/* Summary cards */}
          <div aria-label="Report summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div
              aria-label="Income report"
              data-testid="report-income"
              className="rounded-lg bg-card p-5 ring-1 ring-border"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Income
              </p>
              <p className="mt-1 text-2xl font-bold text-green-600">
                {formatCurrency(totalIncome)}
              </p>
            </div>
            <div
              aria-label="Spent report"
              data-testid="report-spent"
              className="rounded-lg bg-card p-5 ring-1 ring-border"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Spent
              </p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                {formatCurrency(totalSpent)}
              </p>
            </div>
            <div
              aria-label="Net report"
              data-testid="report-net"
              className="rounded-lg bg-card p-5 ring-1 ring-border"
            >
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Net
              </p>
              <p
                className={
                  net < 0
                    ? "mt-1 text-2xl font-bold text-destructive"
                    : "mt-1 text-2xl font-bold text-foreground"
                }
              >
                {formatCurrency(net)}
              </p>
            </div>
          </div>

          {/* Category breakdown */}
          {breakdown.length > 0 && (
            <div className="overflow-hidden rounded-lg ring-1 ring-border">
              <div className="border-b border-border bg-muted/40 px-4 py-2">
                <h2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Spending by Category
                </h2>
              </div>
              <ul aria-label="Spending by Category" className="divide-y divide-border">
                {breakdown.map((row) => {
                  const pct = totalSpent > 0 ? Math.round((row.spent / totalSpent) * 100) : 0;
                  return (
                    <li
                      key={row.id}
                      aria-label={`${row.name} ${pct}% ${formatCurrency(row.spent)}`}
                      data-testid={`category-breakdown-${row.id}`}
                      className="flex items-center gap-4 px-4 py-3"
                    >
                      <span className="w-32 shrink-0 truncate text-sm font-medium">
                        {row.name}
                      </span>
                      <div className="flex-1">
                        <div className="h-2 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
                        {pct}%
                      </span>
                      <span className="w-24 shrink-0 text-right text-sm font-medium">
                        {formatCurrency(row.spent)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
