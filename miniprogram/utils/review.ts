import { DEFAULT_COUNTS, MOODS } from "./constants";

export type ReviewStatus = "draft" | "submitted";
export type ReviewMood = string | null;

export interface ReviewEntry {
  date: string;
  status: ReviewStatus;
  mood: ReviewMood;
  affirmations: string[];
  emotionMoments: string[];
  gratitudes: string[];
  improvement: string;
  learned: string;
  tomorrowTry: string;
  notes: string[];
  createdAt: number;
  updatedAt: number;
  version: 1;
}

export function ensureList(rawValue: unknown, minimumCount: number): string[] {
  const seed = Array.isArray(rawValue) ? rawValue.map((item) => `${item ?? ""}`) : [];

  while (seed.length < minimumCount) {
    seed.push("");
  }

  return seed;
}

export function createEmptyReviewEntry(date: string): ReviewEntry {
  const now = Date.now();

  return {
    date,
    status: "draft",
    mood: null,
    affirmations: ensureList([], DEFAULT_COUNTS.affirmations),
    emotionMoments: ensureList([], DEFAULT_COUNTS.emotionMoments),
    gratitudes: ensureList([], DEFAULT_COUNTS.gratitudes),
    improvement: "",
    learned: "",
    tomorrowTry: "",
    notes: ensureList([], DEFAULT_COUNTS.notes),
    createdAt: now,
    updatedAt: now,
    version: 1
  };
}

export function normalizeReviewEntry(rawValue: Partial<ReviewEntry> | null | undefined, date?: string): ReviewEntry {
  const base = createEmptyReviewEntry(date || rawValue?.date || "");

  return {
    ...base,
    ...rawValue,
    date: date || rawValue?.date || base.date,
    status: rawValue?.status === "submitted" ? "submitted" : "draft",
    mood: rawValue?.mood || null,
    affirmations: ensureList(rawValue?.affirmations, DEFAULT_COUNTS.affirmations),
    emotionMoments: ensureList(rawValue?.emotionMoments, DEFAULT_COUNTS.emotionMoments),
    gratitudes: ensureList(rawValue?.gratitudes, DEFAULT_COUNTS.gratitudes),
    notes: ensureList(rawValue?.notes, DEFAULT_COUNTS.notes),
    improvement: rawValue?.improvement || "",
    learned: rawValue?.learned || "",
    tomorrowTry: rawValue?.tomorrowTry || "",
    createdAt: rawValue?.createdAt || base.createdAt,
    updatedAt: rawValue?.updatedAt || base.updatedAt,
    version: 1
  };
}

export function cloneReviewEntry(entry: ReviewEntry): ReviewEntry {
  return JSON.parse(JSON.stringify(entry));
}

export function getMoodMeta(moodId: string | null) {
  return MOODS.find((item) => item.id === moodId) || null;
}

export function buildPreviewText(entry: ReviewEntry): string {
  const sections = [
    entry.affirmations.filter(Boolean),
    entry.emotionMoments.filter(Boolean),
    entry.gratitudes.filter(Boolean),
    entry.improvement ? [entry.improvement] : [],
    entry.learned ? [entry.learned] : [],
    entry.tomorrowTry ? [entry.tomorrowTry] : [],
    entry.notes.filter(Boolean)
  ];

  const previewList = sections.find((items) => items.length) || [];

  if (!previewList.length) {
    return "暂无复盘内容";
  }

  return previewList.join("\n");
}

export function flattenReviewText(entry: ReviewEntry): string {
  return [
    getMoodMeta(entry.mood)?.label || "",
    ...entry.affirmations,
    ...entry.emotionMoments,
    ...entry.gratitudes,
    entry.improvement,
    entry.learned,
    entry.tomorrowTry,
    ...entry.notes
  ]
    .join(" ")
    .toLowerCase();
}
