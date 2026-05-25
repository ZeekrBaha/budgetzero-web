import { PageHeader } from "@/shared/ui/PageHeader";
import { EmptyState } from "@/shared/ui/EmptyState";
import { CalendarDays } from "lucide-react";

export function PlanPage() {
  return (
    <div className="flex flex-col px-6 py-4">
      <PageHeader title="Plan" description="Set savings targets and spending limits." />
      <EmptyState
        icon={<CalendarDays size={32} />}
        title="No targets set"
        description="Open a category in the budget to set a monthly spending or savings target."
      />
    </div>
  );
}
