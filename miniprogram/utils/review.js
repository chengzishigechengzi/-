const { DEFAULT_COUNTS, MOODS } = require("./constants");

function ensureList(rawValue, minimumCount) {
  const seed = Array.isArray(rawValue) ? rawValue.map((item) => `${item ?? ""}`) : [];

  while (seed.length < minimumCount) {
    seed.push("");
  }

  return seed;
}

function createEmptyReviewEntry(date) {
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

function normalizeReviewEntry(rawValue, date) {
  const base = createEmptyReviewEntry(date || (rawValue && rawValue.date) || "");

  return {
    ...base,
    ...rawValue,
    date: date || (rawValue && rawValue.date) || base.date,
    status: rawValue && rawValue.status === "submitted" ? "submitted" : "draft",
    mood: (rawValue && rawValue.mood) || null,
    affirmations: ensureList(rawValue && rawValue.affirmations, DEFAULT_COUNTS.affirmations),
    emotionMoments: ensureList(rawValue && rawValue.emotionMoments, DEFAULT_COUNTS.emotionMoments),
    gratitudes: ensureList(rawValue && rawValue.gratitudes, DEFAULT_COUNTS.gratitudes),
    notes: ensureList(rawValue && rawValue.notes, DEFAULT_COUNTS.notes),
    improvement: (rawValue && rawValue.improvement) || "",
    learned: (rawValue && rawValue.learned) || "",
    tomorrowTry: (rawValue && rawValue.tomorrowTry) || "",
    createdAt: (rawValue && rawValue.createdAt) || base.createdAt,
    updatedAt: (rawValue && rawValue.updatedAt) || base.updatedAt,
    version: 1
  };
}

function cloneReviewEntry(entry) {
  return JSON.parse(JSON.stringify(entry));
}

function getMoodMeta(moodId) {
  return MOODS.find((item) => item.id === moodId) || null;
}

function buildPreviewText(entry) {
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

function flattenReviewText(entry) {
  return [
    (getMoodMeta(entry.mood) && getMoodMeta(entry.mood).label) || "",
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

module.exports = {
  ensureList,
  createEmptyReviewEntry,
  normalizeReviewEntry,
  cloneReviewEntry,
  getMoodMeta,
  buildPreviewText,
  flattenReviewText
};
