import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  CreditCard,
  BarChart2,
  CalendarDays,
} from "lucide-react";
import { cn } from "@/shared/lib/cn";

const NAV_ITEMS = [
  { to: "/", label: "Budget", icon: <LayoutDashboard size={20} />, end: true },
  { to: "/transactions", label: "Transactions", icon: <ArrowLeftRight size={20} /> },
  { to: "/accounts", label: "Accounts", icon: <CreditCard size={20} /> },
  { to: "/reports", label: "Reports", icon: <BarChart2 size={20} /> },
  { to: "/plan", label: "Plan", icon: <CalendarDays size={20} /> },
];

export function MobileNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-border bg-card md:hidden"
      aria-label="Mobile navigation"
    >
      {NAV_ITEMS.map(({ to, label, icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors",
              isActive ? "text-primary" : "text-muted-foreground",
            )
          }
        >
          {icon}
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
