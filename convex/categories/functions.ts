import { mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { requireUserId } from "../shared/auth";
import {
  categoryNameValidator,
  targetTypeValidator,
  targetFrequencyValidator,
  amountValidator,
  monthValidator,
  validateString,
} from "../shared/validators";

/** All non-hidden categories for the user, ordered by sortOrder. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const categories = await ctx.db
      .query("categories")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    return categories.filter((c) => !c.isHidden).sort((a, b) => a.sortOrder - b.sortOrder);
  },
});

export const create = mutation({
  args: { name: categoryNameValidator },
  handler: async (ctx, { name }) => {
    const userId = await requireUserId(ctx);
    validateString(name, "Category name");
    const existing = await ctx.db
      .query("categories")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const sortOrder = existing.reduce((max, c) => Math.max(max, c.sortOrder), -1) + 1;
    return await ctx.db.insert("categories", {
      userId,
      name,
      sortOrder,
      isHidden: false,
    });
  },
});

export const archive = mutation({
  args: { categoryId: v.id("categories"), fromMonth: monthValidator },
  handler: async (ctx, { categoryId, fromMonth }) => {
    const userId = await requireUserId(ctx);
    const cat = await ctx.db.get(categoryId);
    if (!cat || cat.userId !== userId) throw new Error("Category not found");
    await ctx.db.patch(categoryId, { isHidden: true, hiddenFromMonth: fromMonth });
  },
});

export const setTarget = mutation({
  args: {
    categoryId: v.id("categories"),
    targetType: targetTypeValidator,
    targetAmount: amountValidator,
    targetFrequency: targetFrequencyValidator,
    targetDate: v.optional(monthValidator),
  },
  handler: async (ctx, { categoryId, targetType, targetAmount, targetFrequency, targetDate }) => {
    const userId = await requireUserId(ctx);
    const cat = await ctx.db.get(categoryId);
    if (!cat || cat.userId !== userId) throw new Error("Category not found");
    await ctx.db.patch(categoryId, { targetType, targetAmount, targetFrequency, targetDate });
  },
});

export const removeTarget = mutation({
  args: { categoryId: v.id("categories") },
  handler: async (ctx, { categoryId }) => {
    const userId = await requireUserId(ctx);
    const cat = await ctx.db.get(categoryId);
    if (!cat || cat.userId !== userId) throw new Error("Category not found");
    await ctx.db.patch(categoryId, {
      targetType: undefined,
      targetAmount: undefined,
      targetFrequency: undefined,
      targetDate: undefined,
    });
  },
});
