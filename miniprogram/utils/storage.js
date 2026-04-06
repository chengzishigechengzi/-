const { LEGACY_STORAGE_KEYS, STORAGE_KEYS, STORAGE_SCHEMA_VERSION } = require("./constants");
const { cloneReviewEntry, normalizeReviewEntry } = require("./review");

function readStorageMeta() {
  const rawValue = wx.getStorageSync(STORAGE_KEYS.meta);

  if (!rawValue || typeof rawValue !== "object") {
    return {
      version: 0
    };
  }

  return {
    version: Number(rawValue.version) || 0
  };
}

function readLegacyValue(keys) {
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index];
    const value = wx.getStorageSync(key);

    if (value != null && value !== "") {
      return value;
    }
  }

  return null;
}

function normalizeEntryMap(rawValue) {
  if (Array.isArray(rawValue)) {
    const nextMap = {};

    rawValue.forEach((entry) => {
      const normalizedEntry = normalizeReviewEntry(entry);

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

  const nextMap = {};
  Object.keys(rawValue).forEach((dateKey) => {
    const normalizedEntry = normalizeReviewEntry(rawValue[dateKey], dateKey);

    if (!normalizedEntry.date) {
      return;
    }

    nextMap[normalizedEntry.date] = normalizedEntry;
  });

  return nextMap;
}

function normalizeUiState(rawValue) {
  if (!rawValue || typeof rawValue !== "object") {
    return {
      lastOpenedDate: ""
    };
  }

  return {
    lastOpenedDate: rawValue.lastOpenedDate || ""
  };
}

function readEntryMap() {
  ensureStorageMigrated();
  return normalizeEntryMap(wx.getStorageSync(STORAGE_KEYS.entries));
}

function writeEntryMap(entryMap) {
  wx.setStorageSync(STORAGE_KEYS.entries, entryMap);
}

function writeStorageMeta(version) {
  wx.setStorageSync(STORAGE_KEYS.meta, {
    version,
    migratedAt: Date.now()
  });
}

function ensureStorageMigrated() {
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

function replaceAllEntries(entries) {
  ensureStorageMigrated();
  const nextMap = {};

  entries.forEach((entry) => {
    nextMap[entry.date] = normalizeReviewEntry(entry, entry.date);
  });

  writeEntryMap(nextMap);
}

function getEntryByDate(date) {
  const entryMap = readEntryMap();
  return entryMap[date] ? cloneReviewEntry(entryMap[date]) : null;
}

function saveEntry(entry) {
  const nextEntry = normalizeReviewEntry(
    {
      ...entry,
      updatedAt: Date.now()
    },
    entry.date
  );

  const entryMap = readEntryMap();
  const existingEntry = entryMap[entry.date];

  nextEntry.createdAt = (existingEntry && existingEntry.createdAt) || nextEntry.createdAt;
  entryMap[entry.date] = nextEntry;
  writeEntryMap(entryMap);

  return cloneReviewEntry(nextEntry);
}

function getAllEntries() {
  return Object.values(readEntryMap()).sort((left, right) => right.date.localeCompare(left.date));
}

function deleteEntry(date) {
  const entryMap = readEntryMap();
  delete entryMap[date];
  writeEntryMap(entryMap);
}

function saveUiState(partialState) {
  ensureStorageMigrated();
  const currentState = getUiState();
  wx.setStorageSync(STORAGE_KEYS.uiState, {
    ...currentState,
    ...partialState
  });
}

function getUiState() {
  ensureStorageMigrated();
  return normalizeUiState(wx.getStorageSync(STORAGE_KEYS.uiState));
}

module.exports = {
  ensureStorageMigrated,
  replaceAllEntries,
  getEntryByDate,
  saveEntry,
  getAllEntries,
  deleteEntry,
  saveUiState,
  getUiState
};
