import type { Month } from "@/domain/money/month";
import type {
  TargetType,
  TargetFrequency,
  TargetStatus,
} from "@/domain/targets/target-math";

export type IsoDate = string; // "YYYY-MM-DD"
export type TransactionType = "income" | "expense" | "cc_payment";

export type { TargetType, TargetFrequency, TargetStatus };

export interface Category {
  id: string;
  userId: string;
  name: string;
  sortOrder: number;
  isHidden: boolean;
  hiddenFromMonth?: Month;
  isCreditCardPayment?: boolean;
  targetType?: TargetType;
  targetAmount?: number;
  targetFrequency?: TargetFrequency;
  targetDate?: Month;
}

export interface CategoryBudget {
  id: string;
  userId: string;
  categoryId: string;
  month: Month;
  assigned: number;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  categoryId?: string;
  month: Month;
  description: string;
  amount: number;
  date: IsoDate;
}

export interface BudgetCategoryView {
  categoryId: string;
  name: string;
  assigned: number;
  activity: number; // this-month spend, shown negative
  available: number; // cumulative assigned - cumulative spent
  targetType?: TargetType;
  targetAmount?: number;
  targetFrequency?: TargetFrequency;
  targetDate?: Month;
  targetNeeded: number;
  targetStatus: TargetStatus;
  isCreditCardPayment?: boolean;
}

export interface BudgetMonthView {
  month: Month;
  readyToAssign: number;
  categories: BudgetCategoryView[];
  archivedCategories: { categoryId: string; name: string }[];
}
