import { query } from "../_generated/server";
import { requireUserId } from "../shared/auth";

/**
 * Linked bank accounts. Plaid is not configured in this build, so this always
 * returns an empty list; the Accounts page renders a disabled/empty state.
 */
export const listLinked = query({
  args: {},
  handler: async (ctx) => {
    await requireUserId(ctx);
    return [] as Array<{ id: string; name: string; mask?: string; balance?: number }>;
  },
});
