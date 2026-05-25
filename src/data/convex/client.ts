import { ConvexReactClient } from "convex/react";

const url = import.meta.env.VITE_CONVEX_URL as string | undefined;

if (!url) {
  // Surfaced early so a missing deployment URL is obvious during dev.
  console.error("VITE_CONVEX_URL is not set. Run `npx convex dev` to provision it.");
}

export const convex = new ConvexReactClient(url ?? "");
