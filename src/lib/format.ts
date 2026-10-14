import { format, formatDistanceToNowStrict, isValid, parseISO } from "date-fns";

/**
 * Timestamp captured at module load — lets components derive "days remaining"
 * without calling impure Date functions during render.
 */
export const APP_LOADED_AT = Date.now();

/** $1,250,000 → $1.25M · $12,500 → $12.5K */
export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (Math.abs(value) >= 1_000_000) return `$${(value / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
    if (Math.abs(value) >= 1_000) return `$${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

/** 12840 → 12,840 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/** 4.82 → 4.82x · 12 → 12% */
export function formatPercent(value: number, digits = 1): string {
  return `${value.toFixed(digits).replace(/\.0$/, "")}%`;
}

function toDate(value: string | Date): Date | null {
  if (value instanceof Date) return isValid(value) ? value : null;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : null;
}

/** ISO → May 21, 2026 */
export function formatDate(value: string | Date, pattern = "MMM d, yyyy"): string {
  const date = toDate(value);
  return date ? format(date, pattern) : "—";
}

/** ISO → May 21 */
export function formatDateShort(value: string | Date): string {
  return formatDate(value, "MMM d");
}

/** Relative label: "10 min ago" */
export function relativeTime(value: string | Date): string {
  const date = toDate(value);
  if (!date) return "—";
  return formatDistanceToNowStrict(date, { addSuffix: true });
}

/** Uppercase enum → "In Progress" */
export function humanize(value: string): string {
  return value
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** "Priya Sharma" → "PS" */
export function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
