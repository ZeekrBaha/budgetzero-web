import { PageHeader } from "@/shared/ui/PageHeader";
import { EmptyState } from "@/shared/ui/EmptyState";
import { useCurrentMonth, useTransactions } from "@/data/hooks";
import { formatCurrency } from "@/domain/money/money";
import { BarChart2 } from "lucide-react";

export function ReportsPage() {
  const month = useCurrentMonth();
  const transactions = useTransactions(month);
  const expenses = transactions.filter((t) => t.type === "expense");
  const income = transactions.filter((t) => t.type === "income");
  const totalIncome = income.reduce((acc, t) => acc + t.amount, 0);
  const totalSpent = expenses.reduce((acc, t) => acc + t.amount, 0);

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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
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
            data-testid="report-net"
            className="rounded-lg bg-card p-5 ring-1 ring-border"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Net
            </p>
            <p
              className={
                totalIncome - totalSpent < 0
                  ? "mt-1 text-2xl font-bold text-destructive"
                  : "mt-1 text-2xl font-bold text-foreground"
              }
            >
              {formatCurrency(totalIncome - totalSpent)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
