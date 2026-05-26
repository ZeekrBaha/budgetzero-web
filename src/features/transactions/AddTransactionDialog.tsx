import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { useAddTransaction, useCurrentMonth } from "@/data/hooks";
import { useMockStore } from "@/data/mock/store";
import { cn } from "@/shared/lib/cn";

interface AddTransactionDialogProps {
  mode: "income" | "expense";
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function AddTransactionDialog({ mode }: AddTransactionDialogProps) {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [categoryId, setCategoryId] = useState("");

  const addTransaction = useAddTransaction();
  const currentMonth = useCurrentMonth();
  const categories = useMockStore((s) => s.categories);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!description.trim() || isNaN(num) || num <= 0) return;
    addTransaction({
      type: mode,
      description: description.trim(),
      amount: num,
      date,
      month: currentMonth,
      categoryId: mode === "expense" && categoryId ? categoryId : undefined,
    });
    setDescription("");
    setAmount("");
    setDate(today());
    setCategoryId("");
    setOpen(false);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Trigger asChild>
        <Button variant={mode === "income" ? "default" : "outline"} size="sm">
          {mode === "income" ? "+ Add Income" : "+ Add Expense"}
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <DialogPrimitive.Content
          role="dialog"
          className={cn(
            "fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2",
            "rounded-lg bg-card p-6 shadow-xl ring-1 ring-border",
          )}
        >
          <DialogPrimitive.Title className="mb-4 text-base font-semibold">
            {mode === "income" ? "Add Income" : "Add Expense"}
          </DialogPrimitive.Title>
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "expense" && categories.length > 0 && (
              <div className="space-y-1.5">
                <Label htmlFor="tx-category">Category</Label>
                <select
                  id="tx-category"
                  aria-label="Category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="">— Uncategorized —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="tx-desc">Description</Label>
              <Input
                id="tx-desc"
                placeholder={mode === "income" ? "e.g. Paycheck" : "e.g. Groceries"}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                autoFocus
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tx-amount">Amount</Label>
              <Input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tx-date">Date</Label>
              <Input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <DialogPrimitive.Close asChild>
                <Button type="button" variant="ghost">
                  Cancel
                </Button>
              </DialogPrimitive.Close>
              <Button type="submit">Add</Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
