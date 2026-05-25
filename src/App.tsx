import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Providers } from "./app/providers";
import { Layout } from "./app/layout/Layout";
import { BudgetPage } from "./features/budget/BudgetPage";
import { TransactionsPage } from "./features/transactions/TransactionsPage";
import { AccountsPage } from "./features/accounts/AccountsPage";
import { ReportsPage } from "./features/reports/ReportsPage";
import { PlanPage } from "./features/plan/PlanPage";
import { GuidePage } from "./features/guide/GuidePage";
import { DesignSystemPage } from "./features/design-system/DesignSystemPage";

export default function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<BudgetPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/accounts" element={<AccountsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/plan" element={<PlanPage />} />
            <Route path="/guide" element={<GuidePage />} />
            <Route path="/design-system" element={<DesignSystemPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </Providers>
  );
}
