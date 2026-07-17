const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function toUtcMidnight(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

/** Parses a 'yyyy-mm-dd' string (or Date) as a local calendar date, ignoring time/timezone. */
export function parseDateOnly(input: string | Date): Date {
  if (input instanceof Date) return toUtcMidnight(input);
  const [year, month, day] = input.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/** Returns the Monday of the week containing `date` (weeks run Mon-Fri). */
export function getMonday(input: string | Date): Date {
  const date = parseDateOnly(input);
  const day = date.getUTCDay(); // 0 = Sunday, 1 = Monday, ... 6 = Saturday
  // Treat Sat/Sun as belonging to the following Monday's work week.
  const diffToMonday = day === 0 ? 1 : day === 6 ? 2 : 1 - day;
  const monday = new Date(date);
  monday.setUTCDate(date.getUTCDate() + diffToMonday);
  return monday;
}

/** Returns the Friday of the same Mon-Fri work week as `monday`. */
export function getFriday(monday: Date): Date {
  const friday = new Date(monday);
  friday.setUTCDate(monday.getUTCDate() + 4);
  return friday;
}

/**
 * Computes the display label for the Mon-Fri work week containing `date`.
 * Same month:  "July 20-24"
 * Spans months: "July 29 - Aug 2"
 */
export function getWeekLabel(input: string | Date): string {
  const monday = getMonday(input);
  const friday = getFriday(monday);

  const startMonth = MONTH_NAMES[monday.getUTCMonth()];
  const endMonth = MONTH_NAMES[friday.getUTCMonth()];

  if (startMonth === endMonth) {
    return `${startMonth} ${monday.getUTCDate()}-${friday.getUTCDate()}`;
  }

  const startAbbrev = startMonth.slice(0, 3);
  const endAbbrev = endMonth.slice(0, 3);
  return `${startAbbrev} ${monday.getUTCDate()} - ${endAbbrev} ${friday.getUTCDate()}`;
}

export interface WeekTab {
  label: string;
  monday: Date;
}

/**
 * Builds the list of week tabs to show: always includes the current and next
 * work week (even if empty), plus any other week_label values found in the
 * given dates (e.g. past weeks that have data). Sorted chronologically.
 */
export function generateWeekTabs(weekDates: (string | Date)[]): WeekTab[] {
  const byLabel = new Map<string, Date>();

  const addDate = (d: string | Date) => {
    const monday = getMonday(d);
    const label = getWeekLabel(d);
    if (!byLabel.has(label)) byLabel.set(label, monday);
  };

  const today = new Date();
  addDate(today);
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);
  addDate(nextWeek);

  for (const d of weekDates) addDate(d);

  return Array.from(byLabel.entries())
    .map(([label, monday]) => ({ label, monday }))
    .sort((a, b) => a.monday.getTime() - b.monday.getTime());
}
