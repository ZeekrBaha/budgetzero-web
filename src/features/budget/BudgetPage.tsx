import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useBudgetMonth, useCurrentMonth, useSetCurrentMonth, useSetAssigned } from "@/data/hooks";
import { addMonths } from "@/domain/money/month";
import { formatCurrency } from "@/domain/money/money";
import { EmptyState } from "@/shared/ui/EmptyState";
import { PageHeader } from "@/shared/ui/PageHeader";
import { Badge } from "@/shared/ui/Badge";
import { AddCategoryDialog } from "./AddCategoryDialog";
import { CategoryDetailSheet } from "./CategoryDetailSheet";
import type { BudgetCategoryView } from "@/domain/budget/budget-model";

function formatMonth(m: string): string {
  const [year, month] = m.split("-");
  return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export function BudgetPage() {
  const currentMonth = useCurrentMonth();
  const setMonth = useSetCurrentMonth();
  const view = useBudgetMonth(currentMonth);
  const setAssigned = useSetAssigned();
  const [selectedCategory, setSelectedCategory] = useState<BudgetCategoryView | null>(null);

  const goToPrev = () => setMonth(addMonths(currentMonth, -1));
  const goToNext = () => setMonth(addMonths(currentMonth, 1));

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Budget"
        actions={
          <div className="flex items-center gap-3">
            <AddCategoryDialog />
            <div className="flex items-center gap-1">
              <button
                aria-label="Previous month"
                onClick={goToPrev}
                className="rounded-md p-1 hover:bg-accent"
              >
                <ChevronLeft size={18} />
              </button>
              <span className="min-w-28 text-center text-sm font-medium">
                {formatMonth(currentMonth)}
              </span>
              <button
                aria-label="Next month"
                onClick={goToNext}
                className="rounded-md p-1 hover:bg-accent"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        }
      />

      {/* Ready to Assign banner */}
      <div className="mx-6 mb-4 flex items-center justify-between rounded-lg bg-card px-5 py-4 shadow-sm ring-1 ring-border">
        <span className="text-sm font-medium text-muted-foreground">Ready to Assign</span>
        <span
          className={
            view.readyToAssign < 0
              ? "text-lg font-bold text-destructive"
              : "text-lg font-bold text-foreground"
          }
        >
          {formatCurrency(view.readyToAssign)}
        </span>
      </div>

      {/* Category table */}
      {view.categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Add a category to start assigning your money."
        />
      ) : (
        <div className="mx-6 overflow-hidden rounded-lg ring-1 ring-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2 text-left">Category</th>
                <th className="hidden px-4 py-2 text-left sm:table-cell">Target</th>
                <th className="px-4 py-2 text-right">Assigned</th>
                <th className="hidden px-4 py-2 text-right md:table-cell">Activity</th>
                <th className="px-4 py-2 text-right">Available</th>
              </tr>
            </thead>
            <tbody>
              {view.categories.map((cat) => (
                <tr
                  key={cat.categoryId}
                  data-testid={`category-row-${cat.categoryId}`}
                  className="cursor-pointer border-b border-border last:border-0 hover:bg-muted/20"
                  onClick={() => setSelectedCategory(cat)}
                >
                  <td className="px-4 py-3 font-medium">{cat.name}</td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    {cat.targetStatus !== "none" && (
                      <Badge
                        variant={
                          cat.targetStatus === "met"
                            ? "success"
                            : "warning"
                        }
                      >
                        {cat.targetStatus === "met"
                          ? "On track"
                          : `$${cat.targetNeeded.toFixed(0)} needed`}
                      </Badge>
                    )}
                  </td>
                  <td
                    className="px-4 py-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="sr-only">assigned</span>
                    <input
                      type="number"
                      step="0.01"
                      aria-label={`Assigned amount for ${cat.name}`}
                      className="w-24 rounded border border-transparent bg-transparent text-right focus:border-border focus:outline-none focus:ring-1 focus:ring-ring"
                      value={cat.assigned}
                      onChange={(e) =>
                        setAssigned(cat.categoryId, currentMonth, Number(e.target.value))
                      }
                    />
                  </td>
                  <td className="hidden px-4 py-3 text-right text-muted-foreground md:table-cell">
                    {formatCurrency(cat.activity)}
                  </td>
                  <td
                    className={
                      cat.available < 0
                        ? "px-4 py-3 text-right font-medium text-destructive"
                        : "px-4 py-3 text-right font-medium"
                    }
                  >
                    {formatCurrency(cat.available)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Category detail sheet */}
      <CategoryDetailSheet
        open={selectedCategory !== null}
        onClose={() => setSelectedCategory(null)}
        category={selectedCategory}
      />
    </div>
  );
}
