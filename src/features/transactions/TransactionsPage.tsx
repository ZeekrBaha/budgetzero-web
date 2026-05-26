import { Trash2, ArrowLeftRight } from "lucide-react";
import { PageHeader } from "@/shared/ui/PageHeader";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Button } from "@/shared/ui/button";
import { useCurrentMonth, useTransactions, useDeleteTransaction } from "@/data/hooks";
import { useMockStore } from "@/data/mock/store";
import { formatCurrency } from "@/domain/money/money";
import { AddTransactionDialog } from "./AddTransactionDialog";

export function TransactionsPage() {
  const month = useCurrentMonth();
  const transactions = useTransactions(month);
  const deleteTransaction = useDeleteTransaction();
  const categories = useMockStore((s) => s.categories);

  const getCategoryName = (id?: string) =>
    id ? (categories.find((c) => c.id === id)?.name ?? "—") : "—";

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);
  const totalSpent = transactions
    .filter((t) => t.type !== "income")
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="flex flex-col px-6 py-4">
      <PageHeader
        title="Transactions"
        actions={
          <div className="flex items-center gap-2">
            <AddTransactionDialog mode="income" />
            <AddTransactionDialog mode="expense" />
          </div>
        }
      />

      {/* Summary bar */}
      {transactions.length > 0 && (
        <div
          aria-label="Transaction summary"
          className="mb-4 flex flex-wrap gap-4 text-sm text-muted-foreground"
        >
          <span>
            <span className="font-medium text-foreground">{transactions.length}</span> transactions
          </span>
          <span>
            Income:{" "}
            <span className="font-medium text-green-600">{formatCurrency(totalIncome)}</span>
          </span>
          <span>
            Spent: <span className="font-medium text-foreground">{formatCurrency(totalSpent)}</span>
          </span>
        </div>
      )}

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
                <th className="hidden px-4 py-2 text-left sm:table-cell">Category</th>
                <th className="px-4 py-2 text-right">Amount</th>
                <th className="w-10 px-2 py-2" />
              </tr>
            </thead>
            <tbody>
              {transactions
                .slice()
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((tx) => (
                  <tr
                    key={tx.id}
                    data-testid={`transaction-row-${tx.id}`}
                    className="border-b border-border last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3 text-muted-foreground">{tx.date}</td>
                    <td className="px-4 py-3 font-medium">{tx.description}</td>
                    <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                      {tx.type === "income" ? (
                        <span className="text-green-600">Income</span>
                      ) : (
                        getCategoryName(tx.categoryId)
                      )}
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
                    <td className="px-2 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label="Delete transaction"
                        className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                        onClick={() => deleteTransaction(tx.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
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
