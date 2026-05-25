import type { Month } from "@/domain/money/month";
import { isMonthLte } from "@/domain/money/month";
import { sum } from "@/domain/money/money";
import { computeTargetNeeded } from "@/domain/targets/target-math";
import type {
  Category,
  CategoryBudget,
  Transaction,
  BudgetCategoryView,
  BudgetMonthView,
} from "@/domain/budget/budget-model";

export interface BudgetMonthInput {
  month: Month;
  categories: Category[];
  budgets: CategoryBudget[];
  transactions: Transaction[]; // income + expense + cc_payment
}

/** Should a category be shown for this month? Hidden ones only appear if still relevant. */
function isVisible(cat: Category, month: Month): boolean {
  if (!cat.isHidden) return true;
  // Hidden categories remain visible only up to the month they were hidden from.
  if (cat.hiddenFromMonth) return isMonthLte(month, cat.hiddenFromMonth);
  return false;
}

/**
 * Pure budget computation with YNAB-style cumulative rollover.
 *
 *   readyToAssign = Σ income(≤month) − Σ assigned(≤month)
 *   available     = Σ assigned[cat](≤month) − Σ spent[cat](≤month)
 *   activity      = −Σ spent[cat](=month)         (shown negative)
 *   assigned      = assigned[cat](=month)         (this month only)
 */
export function calculateBudgetMonth(input: BudgetMonthInput): BudgetMonthView {
  const { month, categories, budgets, transactions } = input;

  const incomeUpToMonth = transactions.filter(
    (t) => t.type === "income" && isMonthLte(t.month, month),
  );
  const expensesUpToMonth = transactions.filter(
    (t) => t.type !== "income" && isMonthLte(t.month, month),
  );
  const expensesThisMonth = expensesUpToMonth.filter((t) => t.month === month);

  const totalIncome = sum(incomeUpToMonth.map((t) => t.amount));
  const totalAssigned = sum(
    budgets.filter((b) => isMonthLte(b.month, month)).map((b) => b.assigned),
  );
  const readyToAssign = totalIncome - totalAssigned;

  const visible = categories.filter((c) => isVisible(c, month));

  const categoryViews: BudgetCategoryView[] = visible.map((cat) => {
    const assigned = sum(
      budgets.filter((b) => b.categoryId === cat.id && b.month === month).map((b) => b.assigned),
    );
    const cumulativeAssigned = sum(
      budgets
        .filter((b) => b.categoryId === cat.id && isMonthLte(b.month, month))
        .map((b) => b.assigned),
    );
    const cumulativeSpent = sum(
      expensesUpToMonth.filter((t) => t.categoryId === cat.id).map((t) => t.amount),
    );
    const spentThisMonth = sum(
      expensesThisMonth.filter((t) => t.categoryId === cat.id).map((t) => t.amount),
    );

    const available = cumulativeAssigned - cumulativeSpent;
    const { needed, status } = computeTargetNeeded(cat, assigned, available, month);

    return {
      categoryId: cat.id,
      name: cat.name,
      assigned,
      activity: -spentThisMonth,
      available,
      targetType: cat.targetType,
      targetAmount: cat.targetAmount,
      targetFrequency: cat.targetFrequency,
      targetDate: cat.targetDate,
      targetNeeded: needed,
      targetStatus: status,
      isCreditCardPayment: cat.isCreditCardPayment,
    };
  });

  const archivedCategories = categories
    .filter((c) => !isVisible(c, month))
    .map((c) => ({ categoryId: c.id, name: c.name }));

  return { month, readyToAssign, categories: categoryViews, archivedCategories };
}
