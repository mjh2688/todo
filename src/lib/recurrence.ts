import type { RepeatRule } from "@/lib/types";

export function nextDueDate(current: Date, rule: RepeatRule): Date | null {
  const next = new Date(current);
  switch (rule) {
    case "DAILY":
      next.setDate(next.getDate() + 1);
      return next;
    case "WEEKLY":
      next.setDate(next.getDate() + 7);
      return next;
    case "MONTHLY":
      next.setMonth(next.getMonth() + 1);
      return next;
    case "NONE":
      return null;
  }
}
