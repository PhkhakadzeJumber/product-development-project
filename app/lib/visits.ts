// Sprint 3 · visit requests (03-build/sprints/sprint-3.md, B1 and B2).
// Every day and hour here is Tbilisi time (UTC+4, no daylight saving).

export const TIME_WINDOWS = [
  { value: "morning", label: "Morning", hours: "09:00–12:00" },
  { value: "afternoon", label: "Afternoon", hours: "12:00–17:00" },
  { value: "evening", label: "Evening", hours: "17:00–20:00" },
] as const;

export type TimeWindow = (typeof TIME_WINDOWS)[number]["value"];

export const WORKING_DAYS_OFFERED = 5;

const TBILISI_OFFSET_MS = 4 * 60 * 60 * 1000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type OfferedDay = { iso: string; label: string };

// The next working days (Monday to Friday) after today in Tbilisi, e.g. { iso: "2026-12-21", label: "Mon 21.12" }.
export function nextWorkingDays(now: Date = new Date(), count = WORKING_DAYS_OFFERED): OfferedDay[] {
  const tbilisiNow = new Date(now.getTime() + TBILISI_OFFSET_MS);
  const day = new Date(Date.UTC(tbilisiNow.getUTCFullYear(), tbilisiNow.getUTCMonth(), tbilisiNow.getUTCDate()));
  const days: OfferedDay[] = [];
  while (days.length < count) {
    day.setUTCDate(day.getUTCDate() + 1);
    const weekday = day.getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    days.push({ iso: day.toISOString().slice(0, 10), label: dayLabel(day.toISOString().slice(0, 10)) });
  }
  return days;
}

// "2026-12-21" -> "Mon 21.12"
export function dayLabel(iso: string) {
  const [year, month, date] = iso.split("-").map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, date)).getUTCDay()];
  return `${weekday} ${String(date).padStart(2, "0")}.${String(month).padStart(2, "0")}`;
}

// ["afternoon", "evening"] -> "12:00–17:00 or 17:00–20:00"; [] -> "any time"
export function windowsLabel(windows: readonly string[]) {
  const chosen = TIME_WINDOWS.filter((window) => windows.includes(window.value));
  return chosen.length ? chosen.map((window) => window.hours).join(" or ") : "any time";
}

// ["2026-12-21", "2026-12-23"] -> "Mon 21.12 or Wed 23.12"
export function daysLabel(days: readonly string[]) {
  const labels = [...days].sort().map(dayLabel);
  return labels.length > 1 ? `${labels.slice(0, -1).join(", ")} or ${labels.at(-1)}` : (labels[0] ?? "");
}

// Read date[] columns as text (`visit_days::text[]`): the driver turns a bare date into
// local midnight, which shifts the day in UTC. A Date that still arrives is read in local time.
export function isoDays(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((day) =>
    day instanceof Date
      ? `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`
      : String(day).slice(0, 10),
  );
}
