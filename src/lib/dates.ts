/** Whole local days from `now` until a YYYY-MM-DD date (negative if past). */
export function daysUntil(dateKey: string, now: number): number {
  const [y, m, d] = dateKey.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const n = new Date(now);
  const today = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate());
  return Math.round((target - today) / 86_400_000);
}

export function formatDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-NZ", { weekday: "short", day: "numeric", month: "short" });
}

export function formatWhen(ts: number): string {
  return new Date(ts).toLocaleDateString("en-NZ", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

export function greeting(now: number): string {
  const h = new Date(now).getHours();
  if (h < 5) return "Up late";
  if (h < 12) return "Mōrena";
  if (h < 18) return "Kia ora";
  return "Evening";
}
