import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";
import {
  monthValidator,
  dateValidator,
  amountValidator,
  categoryNameValidator,
  descriptionValidator,
  targetFields,
  transactionTypeValidator,
} from "./shared/validators";

const applicationTables = {
  categories: defineTable({
    userId: v.id("users"),
    name: categoryNameValidator,
    sortOrder: v.number(),
    isHidden: v.boolean(),
    hiddenFromMonth: v.optional(v.string()),
    isCreditCardPayment: v.optional(v.boolean()),
    ...targetFields,
  }).index("by_user", ["userId"]),

  categoryBudgets: defineTable({
    userId: v.id("users"),
    categoryId: v.id("categories"),
    month: monthValidator,
    assigned: amountValidator,
  })
    .index("by_user_and_month", ["userId", "month"])
    .index("by_category_and_month", ["categoryId", "month"]),

  transactions: defineTable({
    userId: v.id("users"),
    type: transactionTypeValidator,
    categoryId: v.optional(v.id("categories")),
    month: monthValidator,
    description: descriptionValidator,
    amount: amountValidator,
    date: dateValidator,
  })
    .index("by_user_and_month", ["userId", "month"])
    .index("by_category_and_month", ["categoryId", "month"])
    .index("by_user_type_and_month", ["userId", "type", "month"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
