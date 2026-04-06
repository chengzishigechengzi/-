import { LEGACY_STORAGE_KEYS, STORAGE_KEYS, STORAGE_SCHEMA_VERSION } from "./constants";
import { cloneReviewEntry, normalizeReviewEntry, ReviewEntry } from "./review";

interface ReviewMap {
  [date: string]: ReviewEntry;
}

export interface ReviewUiState {
  lastOpenedDate: string;
}

interface StorageMeta {
  version: number;
}

function readStorageMeta(): StorageMeta {
  const rawValue = wx.getStorageSync(STORAGE_KEYS.meta);

  if (!rawValue || typeof rawValue !== "object") {
    return {
      version: 0
    };
  }

  return {
    version: Number((rawValue as StorageMeta).version) || 0
  };
}

function readLegacyValue(keys: string[]) {
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index];
    const value = wx.getStorageSync(key);

    if (value != null && value !== "") {
      return value;
    }
  }

  return null;
}

function normalizeEntryMap(rawValue: unknown): ReviewMap {
  if (Array.isArray(rawValue)) {
    const nextMap: ReviewMap = {};

    rawValue.forEach((entry) => {
      const normalizedEntry = normalizeReviewEntry(entry as ReviewEntry);

      if (!normalizedEntry.date) {
        return;
      }

      nextMap[normalizedEntry.date] = normalizedEntry;
    });

    return nextMap;
  }

  if (!rawValue || typeof rawValue !== "object") {
    return {};
  }

  const result: ReviewMap = {};
  Object.keys(rawValue as Record<string, ReviewEntry>).forEach((dateKey) => {
    const normalizedEntry = normalizeReviewEntry((rawValue as Record<string, ReviewEntry>)[dateKey], dateKey);

    if (!normalizedEntry.date) {
      return;
    }

    result[normalizedEntry.date] = normalizedEntry;
  });

  return result;
}

function normalizeUiState(rawValue: unknown): ReviewUiState {
  if (!rawValue || typeof rawValue !== "object") {
    return {
      lastOpenedDate: ""
    };
  }

  return {
    lastOpenedDate: (rawValue as ReviewUiState).lastOpenedDate || ""
  };
}

function readEntryMap(): ReviewMap {
  ensureStorageMigrated();
  return normalizeEntryMap(wx.getStorageSync(STORAGE_KEYS.entries));
}

function writeEntryMap(entryMap: ReviewMap) {
  wx.setStorageSync(STORAGE_KEYS.entries, entryMap);
}

function writeStorageMeta(version: number) {
  wx.setStorageSync(STORAGE_KEYS.meta, {
    version,
    migratedAt: Date.now()
  });
}

export function ensureStorageMigrated() {
  const meta = readStorageMeta();

  if (meta.version >= STORAGE_SCHEMA_VERSION) {
    return;
  }

  const rawEntries = wx.getStorageSync(STORAGE_KEYS.entries) || readLegacyValue(LEGACY_STORAGE_KEYS.entries);
  const rawUiState = wx.getStorageSync(STORAGE_KEYS.uiState) || readLegacyValue(LEGACY_STORAGE_KEYS.uiState);

  writeEntryMap(normalizeEntryMap(rawEntries));
  wx.setStorageSync(STORAGE_KEYS.uiState, normalizeUiState(rawUiState));
  writeStorageMeta(STORAGE_SCHEMA_VERSION);
}

export function replaceAllEntries(entries: ReviewEntry[]) {
  ensureStorageMigrated();
  const nextMap: ReviewMap = {};

  entries.forEach((entry) => {
    nextMap[entry.date] = normalizeReviewEntry(entry, entry.date);
  });

  writeEntryMap(nextMap);
}

export function getEntryByDate(date: string): ReviewEntry | null {
  const entryMap = readEntryMap();
  return entryMap[date] ? cloneReviewEntry(entryMap[date]) : null;
}

export function saveEntry(entry: ReviewEntry): ReviewEntry {
  const nextEntry = normalizeReviewEntry(
    {
      ...entry,
      updatedAt: Date.now()
    },
    entry.date
  );

  const entryMap = readEntryMap();
  const existingEntry = entryMap[entry.date];

  nextEntry.createdAt = existingEntry?.createdAt || nextEntry.createdAt;
  entryMap[entry.date] = nextEntry;
  writeEntryMap(entryMap);

  return cloneReviewEntry(nextEntry);
}

export function getAllEntries(): ReviewEntry[] {
  return Object.values(readEntryMap()).sort((left, right) => right.date.localeCompare(left.date));
}

export function deleteEntry(date: string) {
  const entryMap = readEntryMap();
  delete entryMap[date];
  writeEntryMap(entryMap);
}

export function saveUiState(partialState: Partial<ReviewUiState>) {
  ensureStorageMigrated();
  const currentState = getUiState();
  wx.setStorageSync(STORAGE_KEYS.uiState, {
    ...currentState,
    ...partialState
  });
}

export function getUiState(): ReviewUiState {
  ensureStorageMigrated();
  return normalizeUiState(wx.getStorageSync(STORAGE_KEYS.uiState));
}
