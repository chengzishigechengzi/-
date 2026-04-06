const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

function padNumber(value) {
  return value < 10 ? `0${value}` : `${value}`;
}

function createDateFromKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

function formatDateKey(date) {
  return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())}`;
}

function formatDotDate(dateKey) {
  const date = createDateFromKey(dateKey);
  return `${date.getFullYear()}.${padNumber(date.getMonth() + 1)}.${padNumber(date.getDate())}`;
}

function getWeekdayLabel(dateKey) {
  return WEEKDAYS[createDateFromKey(dateKey).getDay()];
}

function getShortWeekdayLabel(dateKey) {
  return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][createDateFromKey(dateKey).getDay()];
}

function shiftDate(dateKey, offset) {
  const nextDate = createDateFromKey(dateKey);
  nextDate.setDate(nextDate.getDate() + offset);
  return formatDateKey(nextDate);
}

function todayKey() {
  return formatDateKey(new Date());
}

function isToday(dateKey) {
  return dateKey === todayKey();
}

function describeReviewDate(dateKey) {
  if (isToday(dateKey)) {
    return `今天｜${getWeekdayLabel(dateKey)}｜${formatDotDate(dateKey)}`;
  }

  return `${formatDotDate(dateKey)}｜${getWeekdayLabel(dateKey)}`;
}

function describeHistoryDate(dateKey) {
  return `${formatDotDate(dateKey)}｜${getWeekdayLabel(dateKey)}`;
}

function getDiffDays(dateKey, baseDateKey) {
  const diff = createDateFromKey(baseDateKey).getTime() - createDateFromKey(dateKey).getTime();
  return Math.floor(diff / (24 * 60 * 60 * 1000));
}

module.exports = {
  padNumber,
  createDateFromKey,
  formatDateKey,
  formatDotDate,
  getWeekdayLabel,
  getShortWeekdayLabel,
  shiftDate,
  todayKey,
  isToday,
  describeReviewDate,
  describeHistoryDate,
  getDiffDays
};
