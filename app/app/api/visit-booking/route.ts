import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { isClockTime, isIsoDay, visitInstant } from "@/lib/visits";

// Sprint 3 · B2 · the visit time is entered on the doctor's link (by the doctor, or the
// teammate who booked it by phone). A day and a clock time, never free text; both are
// Tbilisi time and are saved as one timestamp. Saving again corrects a mistake.
export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const token = typeof payload?.token === "string" ? payload.token : "";
  const questionId = payload?.question_id != null ? String(payload.question_id) : "";
  const day: unknown = payload?.day;
  const time: unknown = payload?.time;

  if (!isIsoDay(day) || !isClockTime(time)) {
    return NextResponse.json({ error: "invalid_time" }, { status: 400 });
  }
  const visitAt = visitInstant(day, time);
  if (new Date(visitAt).getTime() <= Date.now()) {
    return NextResponse.json({ error: "in_the_past" }, { status: 400 });
  }

  const [doctor] = await sql`select id from doctors where token = ${token}`;
  if (!doctor) {
    return NextResponse.json({ error: "invalid_link" }, { status: 404 });
  }

  // Only this doctor's question, only on a visit request, and not after the patient
  // confirmed the question. The row lock makes one of two saves the first booking.
  const [visit] = await sql`
    with open_request as (
      select id, visit_at as previous_visit_at
      from questions
      where id::text = ${questionId} and doctor_id = ${doctor.id}
        and visit_requested_at is not null and patient_confirmed_at is null
      for update
    )
    update questions q
    set visit_at = ${visitAt}::timestamptz, visit_booked_at = now()
    from open_request r
    where q.id = r.id
    returning q.id::text as question_id, q.patient_id::text as patient_id, q.doctor_id::text as doctor_id,
      r.previous_visit_at is null as first_booking,
      floor(extract(epoch from (q.visit_booked_at - q.visit_requested_at)) / 3600)::int as hours_since_request`;

  if (!visit) {
    const [existing] = await sql`
      select patient_confirmed_at from questions
      where id::text = ${questionId} and doctor_id = ${doctor.id}`;
    if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (existing.patient_confirmed_at) return NextResponse.json({ error: "already_confirmed" }, { status: 409 });
    return NextResponse.json({ error: "no_request" }, { status: 409 });
  }

  // first_booking is false when a booked time is corrected: the page then fires no second event.
  return NextResponse.json(visit);
}

// The patient's page acknowledges the booked visits it has shown. Only visits not seen
// before come back, so patient_views_booked_visit fires once per booked visit.
export async function PATCH(request: Request) {
  const payload = await request.json().catch(() => null);
  const token = typeof payload?.token === "string" ? payload.token : "";
  const ids: unknown = payload?.question_ids;
  if (!token || !Array.isArray(ids) || !ids.length || ids.some((id) => typeof id !== "string" || !id)) {
    return NextResponse.json({ error: "invalid_view" }, { status: 400 });
  }

  // days_until_visit counts calendar days in Tbilisi: a visit tomorrow is 1.
  const events = await sql`
    update questions q
    set visit_viewed_at = now()
    from patients p
    where p.token = ${token} and q.patient_id = p.id
      and q.id::text in (select jsonb_array_elements_text(${JSON.stringify(ids)}::jsonb))
      and q.visit_at is not null and q.visit_viewed_at is null
    returning q.id::text as question_id, q.patient_id::text as patient_id, q.doctor_id::text as doctor_id,
      ((q.visit_at at time zone 'Asia/Tbilisi')::date - (now() at time zone 'Asia/Tbilisi')::date)::int as days_until_visit`;

  return NextResponse.json({ events });
}
