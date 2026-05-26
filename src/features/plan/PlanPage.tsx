import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/shared/ui/PageHeader";
import { EmptyState } from "@/shared/ui/EmptyState";
import { Badge } from "@/shared/ui/Badge";
import { useCurrentMonth, useBudgetMonth } from "@/data/hooks";
import { formatCurrency } from "@/domain/money/money";

const TARGET_TYPE_LABELS: Record<string, string> = {
  monthly_spending: "Monthly Spending",
  monthly_savings: "Monthly Savings",
  balance_by_date: "Balance by Date",
};

const STATUS_VARIANT: Record<string, "success" | "warning" | "destructive"> = {
  met: "success",
  underfunded: "warning",
  overspent: "destructive",
};

const STATUS_LABEL: Record<string, string> = {
  met: "On Track",
  underfunded: "Underfunded",
  overspent: "Overspent",
};

export function PlanPage() {
  const month = useCurrentMonth();
  const { categories } = useBudgetMonth(month);
  const targetRows = categories.filter((c) => c.targetType && c.targetType !== "none");

  return (
    <div className="flex flex-col px-6 py-4">
      <PageHeader title="Plan" description="Set savings targets and spending limits." />

      {targetRows.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={32} />}
          title="No targets set"
          description="Open a category in the budget to set a monthly spending or savings target."
        />
      ) : (
        <div className="overflow-hidden rounded-lg ring-1 ring-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2 text-left">Category</th>
                <th className="px-4 py-2 text-left">Type</th>
                <th className="px-4 py-2 text-right">Target</th>
                <th className="px-4 py-2 text-right">Assigned</th>
                <th className="px-4 py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {targetRows.map((row) => (
                <tr
                  key={row.categoryId}
                  data-testid={`plan-row-${row.categoryId}`}
                  className="border-b border-border last:border-0 hover:bg-muted/20"
                >
                  <td className="px-4 py-3 font-medium">{row.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {TARGET_TYPE_LABELS[row.targetType ?? ""] ?? row.targetType}
                  </td>
                  <td
                    data-testid={`plan-target-${row.categoryId}`}
                    className="px-4 py-3 text-right"
                  >
                    {row.targetAmount != null ? formatCurrency(row.targetAmount) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">{formatCurrency(row.assigned)}</td>
                  <td className="px-4 py-3 text-right">
                    {row.targetStatus ? (
                      <Badge variant={STATUS_VARIANT[row.targetStatus] ?? "default"}>
                        {STATUS_LABEL[row.targetStatus] ?? row.targetStatus}
                      </Badge>
                    ) : (
                      "—"
                    )}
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
