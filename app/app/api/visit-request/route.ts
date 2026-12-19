import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { nextWorkingDays, TIME_WINDOWS } from "@/lib/visits";

const WINDOWS = new Set<string>(TIME_WINDOWS.map((window) => window.value));

// Sprint 3 · B1 · the patient asks for a visit after an answer that says "come in".
// The source is decided here, never by the browser: the doctor's tick, the
// "I still need to book a visit" report, or a new request after a booked time
// that was not one the patient picked ("Ask for another time").
export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const token = typeof payload?.token === "string" ? payload.token : "";
  const questionId = payload?.question_id != null ? String(payload.question_id) : "";
  const days: unknown = payload?.days;
  const windows: unknown = payload?.times_of_day ?? [];

  // Only days the page offered (the next working days in Tbilisi), at least one, no repeats.
  const offered = new Set(nextWorkingDays().map((day) => day.iso));
  if (
    !Array.isArray(days) || !days.length || new Set(days).size !== days.length ||
    days.some((day) => typeof day !== "string" || !offered.has(day))
  ) {
    return NextResponse.json({ error: "invalid_days" }, { status: 400 });
  }
  if (
    !Array.isArray(windows) || new Set(windows).size !== windows.length ||
    windows.some((window) => typeof window !== "string" || !WINDOWS.has(window))
  ) {
    return NextResponse.json({ error: "invalid_times" }, { status: 400 });
  }
  const sortedDays = [...days].sort() as string[];

  // One active request per question. A first request needs the doctor's tick or
  // the book_visit report; a later one is allowed only after a booked time.
  const [question] = await sql`
    update questions q
    set visit_request_source = case
          when q.visit_at is not null then 'another_time'
          when q.needs_visit then 'doctor_tick'
          else 'not_resolved'
        end,
      visit_requested_at = now(),
      visit_days = ${sortedDays}::date[],
      visit_times_of_day = ${windows as string[]}::text[],
      visit_at = null,
      visit_booked_at = null,
      visit_viewed_at = null
    from patients p
    where p.token = ${token} and q.patient_id = p.id and q.id::text = ${questionId}
      and q.answer is not null and q.patient_confirmed_at is null
      and (
        (q.visit_requested_at is null and (q.needs_visit or q.not_resolved_reason = 'book_visit'))
        or q.visit_at is not null
      )
    returning q.id::text as question_id, q.patient_id::text as patient_id, q.doctor_id::text as doctor_id,
      q.visit_request_source as source,
      floor(extract(epoch from (now() - q.answered_at)) / 86400)::int as days_since_answer`;

  if (!question) {
    const [existing] = await sql`
      select q.answer, q.patient_confirmed_at, q.visit_requested_at
      from questions q join patients p on p.id = q.patient_id
      where p.token = ${token} and q.id::text = ${questionId}`;
    if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (!existing.answer) return NextResponse.json({ error: "not_answered" }, { status: 409 });
    if (existing.patient_confirmed_at) return NextResponse.json({ error: "already_confirmed" }, { status: 409 });
    if (existing.visit_requested_at) return NextResponse.json({ error: "already_requested" }, { status: 409 });
    return NextResponse.json({ error: "no_visit_needed" }, { status: 409 });
  }

  return NextResponse.json({
    ...question,
    days_offered: sortedDays.length,
    times_of_day: windows,
  });
}
