"use client";

import { useRouter } from "next/navigation";
import posthog from "posthog-js";
import { useState } from "react";
import { type OfferedDay, TIME_WINDOWS, type TimeWindow } from "@/lib/visits";

function chipClass(on: boolean) {
  return `rounded-xl border px-3.5 py-2.5 text-left text-[14px] font-semibold ${
    on ? "border-brand bg-brand-tint text-brand-dark" : "border-slate-200 bg-white text-slate-900"
  }`;
}

// Sprint 3 · B1 · the patient picks days and, optionally, time windows. The event
// fires only after the server saved the request, never on render.
export default function VisitRequestForm({
  token,
  questionId,
  days,
}: {
  token: string;
  questionId: string;
  days: OfferedDay[];
}) {
  const router = useRouter();
  const [pickedDays, setPickedDays] = useState<string[]>([]);
  const [windows, setWindows] = useState<TimeWindow[]>([]); // empty = any time
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  function toggleDay(iso: string) {
    setPickedDays((current) => (current.includes(iso) ? current.filter((d) => d !== iso) : [...current, iso]));
  }

  function toggleWindow(value: TimeWindow) {
    setWindows((current) => (current.includes(value) ? current.filter((w) => w !== value) : [...current, value]));
  }

  async function send() {
    if (!pickedDays.length || sending) return;
    setSending(true);
    setError("");

    const res = await fetch("/api/visit-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, question_id: questionId, days: pickedDays, times_of_day: windows }),
    }).catch(() => null);

    const answerPage = `/p/${token}/questions/${questionId}`;
    if (!res || !res.ok) {
      const data = res ? await res.json().catch(() => null) : null;
      setSending(false);
      if (data?.error === "already_requested") {
        router.replace(answerPage);
        return;
      }
      setError(
        data?.error === "invalid_days"
          ? "These days are no longer available. Reload the page and pick again."
          : "Could not send. Check your connection and try again.",
      );
      return;
    }

    const data = await res.json().catch(() => null);
    router.replace(answerPage);
    if (!data) return;

    posthog.capture("patient_requests_visit", {
      patient_id: data.patient_id,
      doctor_id: data.doctor_id,
      question_id: data.question_id,
      source: data.source,
      days_since_answer: data.days_since_answer,
      days_offered: data.days_offered,
      times_of_day: data.times_of_day,
    });
  }

  const summary = pickedDays.length
    ? `${pickedDays.length} ${pickedDays.length === 1 ? "day" : "days"} · ${
        windows.length ? TIME_WINDOWS.filter((w) => windows.includes(w.value)).map((w) => w.label.toLowerCase()).join(" or ") : "any time"
      }`
    : "Pick at least one day";

  return (
    <>
      <p className="mt-4 text-[14px] leading-5 text-slate-600">
        Pick the days that suit you. The visit is booked for you and the time appears here, so no call and no trip just to book.
      </p>

      <p className="mt-4 text-[11px] font-semibold tracking-wide text-slate-500">WHICH DAYS SUIT YOU?</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {days.map((day) => {
          const on = pickedDays.includes(day.iso);
          return (
            <button key={day.iso} type="button" onClick={() => toggleDay(day.iso)} aria-pressed={on} className={chipClass(on)}>
              {on && "✓ "}
              {day.label}
            </button>
          );
        })}
      </div>

      <p className="mt-5 text-[11px] font-semibold tracking-wide text-slate-500">
        WHAT TIME OF DAY? (OPTIONAL, PICK ANY) · TBILISI TIME
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {TIME_WINDOWS.map((window) => {
          const on = windows.includes(window.value);
          return (
            <button
              key={window.value}
              type="button"
              onClick={() => toggleWindow(window.value)}
              aria-pressed={on}
              className={chipClass(on)}
            >
              <span className="block">
                {on && "✓ "}
                {window.label}
              </span>
              <span className="block text-[12px] font-normal opacity-80">{window.hours}</span>
            </button>
          );
        })}
        <button type="button" onClick={() => setWindows([])} aria-pressed={!windows.length} className={chipClass(!windows.length)}>
          {!windows.length && "✓ "}Any time
        </button>
      </div>

      <div className="sticky bottom-[82px] -mx-5 mt-auto border-t border-slate-200 bg-white px-5 py-3">
        <p className="mb-2 text-center text-[15px] font-semibold text-slate-900">{summary}</p>
        <button
          type="button"
          onClick={send}
          disabled={!pickedDays.length || sending}
          className="h-[43px] w-full rounded-[10px] bg-brand text-[15px] font-semibold text-white disabled:bg-brand-muted"
        >
          {sending ? "Sending…" : "Send visit request"}
        </button>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      </div>
      {/* Same spacer as the answer page: the shared patient nav is 57px. */}
      <div className="-mx-5 h-[26px] shrink-0 bg-white" aria-hidden="true" />
    </>
  );
}
