/** Format a number as USD currency, e.g. 1234.5 -> "$1,234.50". */
export function formatCurrency(n: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n);
}

/** Sum a list of amounts. */
export function sum(xs: number[]): number {
  return xs.reduce((acc, x) => acc + x, 0);
}
