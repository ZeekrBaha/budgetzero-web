import { Sheet, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import { TargetEditor } from "./TargetEditor";
import { Badge } from "@/shared/ui/Badge";
import { Button } from "@/shared/ui/button";
import { useDeleteCategory } from "@/data/hooks";
import type { BudgetCategoryView } from "@/domain/budget/budget-model";

interface CategoryDetailSheetProps {
  open: boolean;
  onClose: () => void;
  category: BudgetCategoryView | null;
}

export function CategoryDetailSheet({ open, onClose, category }: CategoryDetailSheetProps) {
  const deleteCategory = useDeleteCategory();

  if (!category) return null;

  const statusVariant =
    category.targetStatus === "met"
      ? "success"
      : category.targetStatus === "underfunded"
        ? "warning"
        : "muted";

  const statusLabel =
    category.targetStatus === "met"
      ? "Target met"
      : category.targetStatus === "underfunded"
        ? `$${category.targetNeeded.toFixed(2)} needed`
        : "No target";

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" className="w-80 p-6">
        <SheetTitle className="mb-1 text-base font-semibold">{category.name}</SheetTitle>
        <div className="mb-4">
          <Badge variant={statusVariant}>{statusLabel}</Badge>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">Available</p>
            <p
              className={
                category.available < 0
                  ? "mt-0.5 font-semibold text-destructive"
                  : "mt-0.5 font-semibold"
              }
            >
              ${category.available.toFixed(2)}
            </p>
          </div>
          <div className="rounded-lg bg-muted/40 p-3">
            <p className="text-xs text-muted-foreground">Spent</p>
            <p className="mt-0.5 font-semibold">${Math.abs(category.activity).toFixed(2)}</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="mb-3 text-sm font-medium text-foreground">Target</p>
          <TargetEditor categoryId={category.categoryId} onSaved={onClose} />
        </div>

        <Button
          variant="destructive"
          size="sm"
          className="w-full"
          onClick={() => {
            deleteCategory(category.categoryId);
            onClose();
          }}
        >
          Delete Category
        </Button>
      </SheetContent>
    </Sheet>
  );
}
