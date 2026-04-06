const { getDiffDays, todayKey } = require("./date");
const { flattenReviewText } = require("./review");

function filterHistoryEntries(entries, filters) {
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

module.exports = {
  filterHistoryEntries
};
