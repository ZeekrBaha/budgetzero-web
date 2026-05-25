import { PageHeader } from "@/shared/ui/PageHeader";
import { EmptyState } from "@/shared/ui/EmptyState";
import { CreditCard } from "lucide-react";

export function AccountsPage() {
  return (
    <div className="flex flex-col px-6 py-4">
      <PageHeader title="Accounts" />
      <EmptyState
        icon={<CreditCard size={32} />}
        title="No accounts connected"
        description="Account linking is coming soon. Track your spending manually in the meantime."
      />
    </div>
  );
}
