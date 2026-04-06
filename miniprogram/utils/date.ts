const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

export function padNumber(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

export function createDateFromKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function formatDateKey(date: Date): string {
  return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())}`;
}

export function formatDotDate(dateKey: string): string {
  const date = createDateFromKey(dateKey);
  return `${date.getFullYear()}.${padNumber(date.getMonth() + 1)}.${padNumber(date.getDate())}`;
}

export function getWeekdayLabel(dateKey: string): string {
  return WEEKDAYS[createDateFromKey(dateKey).getDay()];
}

export function getShortWeekdayLabel(dateKey: string): string {
  return ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][createDateFromKey(dateKey).getDay()];
}

export function shiftDate(dateKey: string, offset: number): string {
  const nextDate = createDateFromKey(dateKey);
  nextDate.setDate(nextDate.getDate() + offset);
  return formatDateKey(nextDate);
}

export function todayKey(): string {
  return formatDateKey(new Date());
}

export function isToday(dateKey: string): boolean {
  return dateKey === todayKey();
}

export function describeReviewDate(dateKey: string): string {
  if (isToday(dateKey)) {
    return `今天｜${getWeekdayLabel(dateKey)}｜${formatDotDate(dateKey)}`;
  }

  return `${formatDotDate(dateKey)}｜${getWeekdayLabel(dateKey)}`;
}

export function describeHistoryDate(dateKey: string): string {
  return `${formatDotDate(dateKey)}｜${getWeekdayLabel(dateKey)}`;
}

export function getDiffDays(dateKey: string, baseDateKey: string): number {
  const diff = createDateFromKey(baseDateKey).getTime() - createDateFromKey(dateKey).getTime();
  return Math.floor(diff / (24 * 60 * 60 * 1000));
}
