export type Month = string; // "YYYY-MM"

/** Number of months from `a` to `b` (positive if b is later). */
export function monthDiff(a: Month, b: Month): number {
  const [ay, am] = a.split("-").map(Number);
  const [by, bm] = b.split("-").map(Number);
  return (by - ay) * 12 + (bm - am);
}

/** Add `delta` months to `m`, wrapping years correctly. */
export function addMonths(m: Month, delta: number): Month {
  const [y, mo] = m.split("-").map(Number);
  const total = y * 12 + (mo - 1) + delta;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${String(nm).padStart(2, "0")}`;
}

/** True when `a` is the same month as, or earlier than, `b`. */
export function isMonthLte(a: Month, b: Month): boolean {
  // "YYYY-MM" is lexicographically ordered, so string comparison is safe.
  return a <= b;
}

/** The current month as "YYYY-MM". */
export function currentMonth(): Month {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
