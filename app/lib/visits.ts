// Sprint 3 · visit requests (03-build/sprints/sprint-3.md, B1 and B2).
// Every day and hour here is Tbilisi time (UTC+4, no daylight saving).

// `from` is inside the window and `to` is not, so 12:00 is afternoon and 17:00 is evening.
// `suggested` is where the doctor's time field starts (B2).
export const TIME_WINDOWS = [
  { value: "morning", label: "Morning", hours: "09:00–12:00", from: "09:00", to: "12:00", suggested: "10:00" },
  { value: "afternoon", label: "Afternoon", hours: "12:00–17:00", from: "12:00", to: "17:00", suggested: "13:00" },
  { value: "evening", label: "Evening", hours: "17:00–20:00", from: "17:00", to: "20:00", suggested: "17:00" },
] as const;

export type TimeWindow = (typeof TIME_WINDOWS)[number]["value"];

export const WORKING_DAYS_OFFERED = 5;

const TBILISI_OFFSET_MS = 4 * 60 * 60 * 1000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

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

// ---- B2 · the booked visit: one timestamp (visit_at), entered and shown as a Tbilisi day and time ----

// A real calendar day written "2026-12-24".
export function isIsoDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

// A 24-hour clock time written "13:00", as the browser's time input gives it.
export function isClockTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

// ("2026-12-24", "13:00") -> "2026-12-24T13:00:00+04:00", the instant saved in visit_at.
export function visitInstant(day: string, time: string) {
  return `${day}T${time}:00+04:00`;
}

// A saved instant back to its Tbilisi day and time: { day: "2026-12-24", time: "13:00" }.
export function visitDayAndTime(value: string | Date) {
  const shifted = new Date(new Date(value).getTime() + TBILISI_OFFSET_MS).toISOString();
  return { day: shifted.slice(0, 10), time: shifted.slice(11, 16) };
}

export function todayInTbilisi(now: Date = new Date()) {
  return visitDayAndTime(now).day;
}

// "2026-12-24" -> "Thursday 24.12"
export function longDayLabel(iso: string) {
  const [year, month, date] = iso.split("-").map(Number);
  const weekday = WEEKDAYS_LONG[new Date(Date.UTC(year, month - 1, date)).getUTCDay()];
  return `${weekday} ${String(date).padStart(2, "0")}.${String(month).padStart(2, "0")}`;
}

// The same words on the patient's page and the doctor's link: "Thursday 24.12, 13:00".
export function visitLabel(value: string | Date) {
  const { day, time } = visitDayAndTime(value);
  return `${longDayLabel(day)}, ${time}`;
}

// Where the doctor's time field starts: inside the earliest window the patient picked.
export function suggestedTime(windows: readonly string[]) {
  return TIME_WINDOWS.find((window) => windows.includes(window.value))?.suggested ?? "10:00";
}

// True when the day is one the patient picked and the time is inside one of their windows
// (no windows = any time). Otherwise the patient's page says "Not one of the times you picked".
export function isPickedTime(day: string, time: string, days: readonly string[], windows: readonly string[]) {
  if (!days.includes(day)) return false;
  const chosen = TIME_WINDOWS.filter((window) => windows.includes(window.value));
  return !chosen.length || chosen.some((window) => time >= window.from && time < window.to);
}
