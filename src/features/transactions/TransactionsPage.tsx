import { PageHeader } from "@/shared/ui/PageHeader";
import { EmptyState } from "@/shared/ui/EmptyState";
import { useCurrentMonth, useTransactions } from "@/data/hooks";
import { formatCurrency } from "@/domain/money/money";
import { ArrowLeftRight } from "lucide-react";

export function TransactionsPage() {
  const month = useCurrentMonth();
  const transactions = useTransactions(month);

  return (
    <div className="flex flex-col px-6 py-4">
      <PageHeader title="Transactions" />
      {transactions.length === 0 ? (
        <EmptyState
          icon={<ArrowLeftRight size={32} />}
          title="No transactions this month"
          description="Add income or expenses to track your spending."
        />
      ) : (
        <div className="overflow-hidden rounded-lg ring-1 ring-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2 text-left">Date</th>
                <th className="px-4 py-2 text-left">Description</th>
                <th className="px-4 py-2 text-left">Category</th>
                <th className="px-4 py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr
                  key={tx.id}
                  data-testid={`transaction-row-${tx.id}`}
                  className="border-b border-border last:border-0 hover:bg-muted/20"
                >
                  <td className="px-4 py-3 text-muted-foreground">{tx.date}</td>
                  <td className="px-4 py-3 font-medium">{tx.description}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {tx.type === "income" ? "Income" : tx.categoryId ?? "—"}
                  </td>
                  <td
                    className={
                      tx.type === "income"
                        ? "px-4 py-3 text-right font-medium text-green-600"
                        : "px-4 py-3 text-right font-medium"
                    }
                  >
                    {tx.type === "income" ? "+" : "−"} {formatCurrency(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
