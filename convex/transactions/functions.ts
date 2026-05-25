import { mutation, query } from "../_generated/server";
import { v } from "convex/values";
import { requireUserId } from "../shared/auth";
import {
  amountValidator,
  dateValidator,
  descriptionValidator,
  validateAmount,
  validateDate,
  validateString,
} from "../shared/validators";

const monthOf = (date: string): string => date.slice(0, 7);

/** All transactions (income + expense) for the user in a given month. */
export const listByMonth = query({
  args: { month: v.string() },
  handler: async (ctx, { month }) => {
    const userId = await requireUserId(ctx);
    const rows = await ctx.db
      .query("transactions")
      .withIndex("by_user_and_month", (q) => q.eq("userId", userId).eq("month", month))
      .collect();
    return rows.sort((a, b) => (a.date < b.date ? 1 : -1));
  },
});

export const addIncome = mutation({
  args: {
    description: descriptionValidator,
    amount: amountValidator,
    date: dateValidator,
  },
  handler: async (ctx, { description, amount, date }) => {
    const userId = await requireUserId(ctx);
    validateString(description, "Description");
    validateAmount(amount);
    validateDate(date);
    return await ctx.db.insert("transactions", {
      userId,
      type: "income",
      month: monthOf(date),
      description,
      amount,
      date,
    });
  },
});

export const addTransaction = mutation({
  args: {
    categoryId: v.id("categories"),
    description: descriptionValidator,
    amount: amountValidator,
    date: dateValidator,
  },
  handler: async (ctx, { categoryId, description, amount, date }) => {
    const userId = await requireUserId(ctx);
    validateString(description, "Description");
    validateAmount(amount);
    validateDate(date);
    const cat = await ctx.db.get(categoryId);
    if (!cat || cat.userId !== userId) throw new Error("Category not found");
    return await ctx.db.insert("transactions", {
      userId,
      type: "expense",
      categoryId,
      month: monthOf(date),
      description,
      amount,
      date,
    });
  },
});

export const remove = mutation({
  args: { id: v.id("transactions") },
  handler: async (ctx, { id }) => {
    const userId = await requireUserId(ctx);
    const txn = await ctx.db.get(id);
    if (!txn || txn.userId !== userId) throw new Error("Transaction not found");
    await ctx.db.delete(id);
  },
});

export const setCategory = mutation({
  args: { id: v.id("transactions"), categoryId: v.id("categories") },
  handler: async (ctx, { id, categoryId }) => {
    const userId = await requireUserId(ctx);
    const txn = await ctx.db.get(id);
    if (!txn || txn.userId !== userId) throw new Error("Transaction not found");
    const cat = await ctx.db.get(categoryId);
    if (!cat || cat.userId !== userId) throw new Error("Category not found");
    await ctx.db.patch(id, { categoryId });
  },
});
