import { cn } from "@/shared/lib/cn";
import { formatCurrency } from "@/domain/money/money";

interface AmountDisplayProps {
  amount: number;
  /** Show green for positive, red for negative (default: true) */
  colored?: boolean;
  className?: string;
  prefix?: string;
}

export function AmountDisplay({ amount, colored = true, className, prefix }: AmountDisplayProps) {
  const colorClass =
    colored && amount > 0
      ? "text-green-600 dark:text-green-400"
      : colored && amount < 0
        ? "text-destructive"
        : "text-muted-foreground";

  return (
    <span className={cn("tabular-nums", colored && colorClass, className)}>
      {prefix}
      {formatCurrency(amount)}
    </span>
  );
}
