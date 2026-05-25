import { mutation } from "../_generated/server";
import { v } from "convex/values";
import { requireUserId } from "../shared/auth";
import { amountValidator, monthValidator, validateAmount, validateMonth } from "../shared/validators";

/** Set (upsert) the assigned amount for a category in a month. */
export const setAssigned = mutation({
  args: {
    categoryId: v.id("categories"),
    month: monthValidator,
    assigned: amountValidator,
  },
  handler: async (ctx, { categoryId, month, assigned }) => {
    const userId = await requireUserId(ctx);
    validateMonth(month);
    validateAmount(assigned);
    const cat = await ctx.db.get(categoryId);
    if (!cat || cat.userId !== userId) throw new Error("Category not found");

    const existing = await ctx.db
      .query("categoryBudgets")
      .withIndex("by_category_and_month", (q) =>
        q.eq("categoryId", categoryId).eq("month", month),
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { assigned });
    } else {
      await ctx.db.insert("categoryBudgets", { userId, categoryId, month, assigned });
    }
  },
});
