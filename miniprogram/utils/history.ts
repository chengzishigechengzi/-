import { getDiffDays, todayKey } from "./date";
import { flattenReviewText, ReviewEntry } from "./review";

export type HistoryRange = "7d" | "30d" | "180d" | "365d";

export interface HistoryFilters {
  range: HistoryRange;
  keyword: string;
  mood: string;
}

export function filterHistoryEntries(entries: ReviewEntry[], filters: HistoryFilters): ReviewEntry[] {
  const keyword = filters.keyword.trim().toLowerCase();
  const baseDate = todayKey();

  return entries.filter((entry) => {
    if (filters.mood && entry.mood !== filters.mood) {
      return false;
    }

    if (filters.range === "7d" && getDiffDays(entry.date, baseDate) > 6) {
      return false;
    }

    if (filters.range === "30d" && getDiffDays(entry.date, baseDate) > 29) {
      return false;
    }

    if (filters.range === "180d" && getDiffDays(entry.date, baseDate) > 179) {
      return false;
    }

    if (filters.range === "365d" && getDiffDays(entry.date, baseDate) > 364) {
      return false;
    }

    if (keyword && !flattenReviewText(entry).includes(keyword)) {
      return false;
    }

    return true;
  });
}
