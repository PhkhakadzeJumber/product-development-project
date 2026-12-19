"use client";

import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { useState } from "react";
import { dayLabel, isClockTime, isIsoDay, isPickedTime, longDayLabel, suggestedTime } from "@/lib/visits";

export type BookedVisit = { day: string; time: string; name: string };

function chipClass(on: boolean) {
  return `rounded-xl border px-3.5 py-2.5 text-left text-sm font-semibold ${
    on ? "border-brand bg-brand-tint text-brand-dark" : "border-slate-200 bg-white text-slate-900"
  }`;
}

// Sprint 3 · B2 · Figma "S3 5": the doctor (or the teammate who booked by phone) enters
// the visit as one tap on a day and a time, never free text. Every day and hour is Tbilisi
// time. doctor_books_visit fires only after the server saved a first booking, never on render.
export default function BookVisitForm({
  token,
  questionId,
  patientName,
  requestedDays,
  windows,
  today,
  booked,
  otherVisits,
}: {
  token: string;
  questionId: string;
  patientName: string;
  requestedDays: string[];
  windows: string[];
  today: string;
  booked: { day: string; time: string } | null;
  otherVisits: BookedVisit[];
}) {
  const router = useRouter();
  // A day that has already passed cannot be booked, so it is not offered.
  const openDays = requestedDays.filter((day) => day >= today);
  const [editing, setEditing] = useState(!booked);
  const [day, setDay] = useState(booked?.day ?? "");
  const [anotherDay, setAnotherDay] = useState(booked ? !openDays.includes(booked.day) : false);
  const [time, setTime] = useState(booked?.time ?? suggestedTime(windows));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const ready = isIsoDay(day) && isClockTime(time);
  const sameDay = isIsoDay(day)
    ? otherVisits.filter((visit) => visit.day === day).sort((a, b) => a.time.localeCompare(b.time))
    : [];
  const taken = sameDay.filter((visit) => visit.time === time);
  const outside = ready && !isPickedTime(day, time, requestedDays, windows);

  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    setError("");

    const res = await fetch("/api/visit-booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, question_id: questionId, day, time }),
    }).catch(() => null);

    if (!res || !res.ok) {
      const data = res ? await res.json().catch(() => null) : null;
      setSaving(false);
      setError(
        data?.error === "in_the_past"
          ? "That time has already passed. Pick a later day or time."
          : data?.error === "already_confirmed"
            ? `${patientName} has confirmed this question as solved, so the visit can no longer be changed.`
            : data?.error === "no_request"
              ? "This visit request is no longer open. Reload the page."
              : "Could not save the visit time. Check your connection and try again.",
      );
      return;
    }

    const data = await res.json().catch(() => null);
    setSaving(false);
    setSaved(true);
    setEditing(false);
    router.refresh();
    // A corrected time is the same booking: no second event.
    if (!data?.first_booking) return;

    posthog.capture("doctor_books_visit", {
      doctor_id: data.doctor_id,
      patient_id: data.patient_id,
      question_id: data.question_id,
      hours_since_request: data.hours_since_request,
    });
  }

  if (!editing) {
    return (
      <div className="flex flex-col gap-3">
        {saved && (
          <p className="rounded-xl border border-brand-soft bg-brand-tint p-3 text-sm font-semibold text-brand-dark">
            ✓ Visit time saved. {patientName} will see it when they open their link.
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setSaved(false);
            setEditing(true);
          }}
          className="w-fit rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800"
        >
          Change the visit time
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500">DAY</p>
        <div className="flex flex-wrap gap-2">
          {openDays.map((iso) => {
            const on = !anotherDay && day === iso;
            return (
              <button
                key={iso}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setAnotherDay(false);
                  setDay(iso);
                }}
                className={chipClass(on)}
              >
                {on && "✓ "}
                {dayLabel(iso)}
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={anotherDay}
            onClick={() => {
              if (anotherDay) return;
              setAnotherDay(true);
              setDay("");
            }}
            className={chipClass(anotherDay)}
          >
            {anotherDay && "✓ "}Another day…
          </button>
        </div>
        {!openDays.length && (
          <p className="mt-2 text-xs text-slate-500">
            The days {patientName} picked have passed. Pick another day.
          </p>
        )}
        {anotherDay && (
          <input
            type="date"
            value={day}
            min={today}
            onChange={(event) => setDay(event.target.value)}
            aria-label="Another day"
            className="mt-2 block rounded-xl border-2 border-brand bg-white px-3 py-2.5 text-sm font-semibold outline-none"
          />
        )}
      </div>

      <div>
        <label htmlFor={`visit-time-${questionId}`} className="mb-2 block text-xs font-semibold tracking-wide text-slate-500">
          TIME · TBILISI TIME
        </label>
        <input
          id={`visit-time-${questionId}`}
          type="time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          className="block rounded-xl border-2 border-brand bg-white px-3 py-2.5 text-sm font-semibold outline-none"
        />
      </div>

      {isIsoDay(day) && (
        <p className="text-sm text-slate-600">
          {sameDay.length ? (
            <>
              Also on {dayLabel(day)} through MediBook:{" "}
              <span className="font-semibold text-slate-900">
                {sameDay.map((visit) => `${visit.time} ${visit.name}`).join(" · ")}
              </span>
            </>
          ) : (
            <>No other visit is booked through MediBook on {dayLabel(day)}.</>
          )}
        </p>
      )}

      {ready && taken.length > 0 && (
        <p className="rounded-xl border border-orange-300 bg-orange-50 p-3 text-sm font-semibold text-orange-700">
          {time} on {dayLabel(day)} is already taken: {taken.map((visit) => visit.name).join(", ")}. Pick another time.
        </p>
      )}

      {outside && (
        <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
          Not one of the times {patientName} picked. Their page will say so, and they can ask for another time.
        </p>
      )}

      {ready && (
        <p className="rounded-xl border border-brand-soft bg-brand-tint p-3 text-sm text-brand-dark">
          {patientName} will see:{" "}
          <span className="font-semibold">
            {longDayLabel(day)}, {time}
          </span>
        </p>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Book the time with the clinic first: the clinic&apos;s own schedule is not in MediBook.
        </p>
        <div className="flex shrink-0 gap-2">
          {booked && (
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-800"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={!ready || saving}
            className="rounded-xl bg-brand px-5 py-3 font-semibold text-white disabled:bg-brand-muted"
          >
            {saving ? "Saving…" : "Save visit time"}
          </button>
        </div>
      </div>
    </div>
  );
}
