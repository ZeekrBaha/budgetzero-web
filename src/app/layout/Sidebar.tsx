import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  CreditCard,
  BarChart2,
  CalendarDays,
  BookOpen,
  Palette,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Budget", icon: <LayoutDashboard size={18} />, end: true },
  { to: "/transactions", label: "Transactions", icon: <ArrowLeftRight size={18} /> },
  { to: "/accounts", label: "Accounts", icon: <CreditCard size={18} /> },
  { to: "/reports", label: "Reports", icon: <BarChart2 size={18} /> },
  { to: "/plan", label: "Plan", icon: <CalendarDays size={18} /> },
  { to: "/guide", label: "Guide", icon: <BookOpen size={18} /> },
];

export function Sidebar() {
  return (
    <aside className="flex h-full w-56 flex-col border-r border-border bg-card">
      <div className="flex h-14 items-center px-5 font-semibold tracking-tight text-foreground">
        BudgetZero
      </div>
      <nav className="flex-1 space-y-0.5 px-2 py-2" aria-label="Sidebar navigation">
        {NAV_ITEMS.map(({ to, label, icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )
            }
          >
            {icon}
            {label}
          </NavLink>
        ))}
      </nav>
      {/* Design system link — dev reference only */}
      <div className="px-2 py-2 border-t border-border">
        <NavLink
          to="/design-system"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-xs font-medium transition-colors",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground/60 hover:bg-accent hover:text-foreground",
            )
          }
        >
          <Palette size={14} />
          Design System
        </NavLink>
      </div>
    </aside>
  );
}
