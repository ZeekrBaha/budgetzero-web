import { useState } from "react";
import { useMockStore } from "@/data/mock/store";
import { useUpdateCategory } from "@/data/hooks";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import type { TargetType, TargetFrequency } from "@/domain/budget/budget-model";

const TARGET_TYPES: { value: "none" | TargetType; label: string }[] = [
  { value: "none", label: "No target" },
  { value: "monthly_spending", label: "Monthly spending" },
  { value: "monthly_savings", label: "Monthly savings" },
  { value: "balance_by_date", label: "Balance by date" },
];

const FREQUENCIES: { value: TargetFrequency; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
  { value: "custom_date", label: "By date" },
];

interface TargetEditorProps {
  categoryId: string;
  onSaved?: () => void;
}

export function TargetEditor({ categoryId, onSaved }: TargetEditorProps) {
  const cat = useMockStore((s) => s.categories.find((c) => c.id === categoryId));
  const updateCategory = useUpdateCategory();

  const [targetType, setTargetType] = useState<"none" | TargetType>(
    cat?.targetType ?? "none",
  );
  const [amount, setAmount] = useState<string>(String(cat?.targetAmount ?? ""));
  const [frequency, setFrequency] = useState<TargetFrequency>(
    cat?.targetFrequency ?? "monthly",
  );
  const [targetDate, setTargetDate] = useState<string>(cat?.targetDate ?? "");

  const handleSave = () => {
    if (targetType === "none") {
      updateCategory(categoryId, {
        targetType: undefined,
        targetAmount: undefined,
        targetFrequency: undefined,
        targetDate: undefined,
      });
    } else {
      updateCategory(categoryId, {
        targetType,
        targetAmount: Number(amount) || 0,
        targetFrequency: frequency,
        targetDate: frequency === "custom_date" ? targetDate : undefined,
      });
    }
    onSaved?.();
  };

  const showAmountAndFrequency = targetType !== "none";
  const showDatePicker = showAmountAndFrequency && frequency === "custom_date";

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="target-type">Target type</Label>
        <select
          id="target-type"
          aria-label="Target type"
          value={targetType}
          onChange={(e) => setTargetType(e.target.value as "none" | TargetType)}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        >
          {TARGET_TYPES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {showAmountAndFrequency && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="target-amount">Target amount</Label>
            <Input
              id="target-amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="target-freq">Frequency</Label>
            <select
              id="target-freq"
              aria-label="Frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as TargetFrequency)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {FREQUENCIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {showDatePicker && (
            <div className="space-y-1.5">
              <Label htmlFor="target-date">Target month (YYYY-MM)</Label>
              <Input
                id="target-date"
                type="month"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
          )}
        </>
      )}

      <Button onClick={handleSave} className="w-full">
        Save target
      </Button>
    </div>
  );
}
