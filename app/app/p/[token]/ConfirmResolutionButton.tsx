"use client";

import Link from "next/link";
import posthog from "posthog-js";
import { useState } from "react";

const REASONS = [
  { value: "book_visit", label: "I still need to book a visit" },
  { value: "medicine", label: "I still need a prescription or medicine" },
  { value: "other", label: "Something else" },
] as const;

type Reason = (typeof REASONS)[number]["value"];

function AskForVisitLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="flex h-[43px] w-full items-center justify-center rounded-[10px] bg-brand text-[15px] font-semibold text-white"
    >
      Ask for a visit
    </Link>
  );
}

// S1 · Gela confirms the answer settled it. The event is captured in this tap
// handler only after the server returns OK, never on render.
export default function ConfirmResolutionButton({
  token,
  questionId,
  variant = "card",
  patientFirstName = "Gela",
  doctorShortName = "your doctor",
  initiallyResolved = false,
  initialNotResolvedReason = null,
  needsVisit = false,
  visitRequested = false,
}: {
  token: string;
  questionId: string;
  variant?: "card" | "frame";
  patientFirstName?: string;
  doctorShortName?: string;
  initiallyResolved?: boolean;
  initialNotResolvedReason?: string | null;
  needsVisit?: boolean;
  visitRequested?: boolean;
}) {
  const [resolved, setResolved] = useState(initiallyResolved);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notResolvedReason, setNotResolvedReason] = useState<string | null>(
    initialNotResolvedReason,
  );
  const [picking, setPicking] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportError, setReportError] = useState("");

  async function confirm() {
    if (sending || resolved) return;
    setSending(true);
    setError("");

    const res = await fetch("/api/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, question_id: questionId }),
    }).catch(() => null);

    if (!res || !res.ok) {
      const data = res ? await res.json().catch(() => null) : null;
      setSending(false);
      // A second tap (or a reload after another tap) is already settled: show
      // Resolved, but do not fire the north star event a second time.
      if (data?.error === "already_confirmed") {
        setResolved(true);
        return;
      }
      setError(
        data?.error === "not_answered"
          ? "Your doctor has not answered this yet."
          : "Could not confirm. Check your connection and try again.",
      );
      return;
    }

    setResolved(true);
    setSending(false);

    const data = await res.json().catch(() => null);
    if (!data) return;

    posthog.capture("patient_confirms_remote_resolution", {
      patient_id: data.patient_id,
      doctor_id: data.doctor_id,
      resolution_type: "answer",
      days_since_request: data.days_since_request,
      is_first_resolution_for_patient: data.is_first_resolution_for_patient,
    });
  }

  async function reportNotResolved(reason: Reason) {
    if (reporting || notResolvedReason) return;
    setReporting(true);
    setReportError("");

    const res = await fetch("/api/not-resolved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, question_id: questionId, reason }),
    }).catch(() => null);

    if (!res || !res.ok) {
      const data = res ? await res.json().catch(() => null) : null;
      setReporting(false);
      if (data?.error === "already_reported") {
        setNotResolvedReason(reason);
        setPicking(false);
        return;
      }
      if (data?.error === "already_confirmed") {
        setResolved(true);
        setPicking(false);
        return;
      }
      setReportError("Could not save. Check your connection and try again.");
      return;
    }

    const data = await res.json().catch(() => null);
    setNotResolvedReason(reason);
    setPicking(false);
    setReporting(false);
    if (!data) return;

    posthog.capture("patient_reports_not_resolved", {
      patient_id: data.patient_id,
      doctor_id: data.doctor_id,
      question_id: data.question_id,
      reason: data.reason,
      days_since_request: data.days_since_request,
    });
  }

  // Sprint 3 · B1: the two ways into the visit request. The doctor's tick comes
  // first; otherwise "I still need to book a visit" leads to the same picker.
  const visitHref = `/p/${token}/questions/${questionId}/visit`;
  const canAskForVisit = !visitRequested && (needsVisit || notResolvedReason === "book_visit");

  const notResolvedLabel =
    REASONS.find((r) => r.value === notResolvedReason)?.label ?? notResolvedReason;

  // A render helper, not a component, so React does not remount it on every render.
  function renderNotResolvedBlock() {
    if (notResolvedReason) {
      return (
        <div className="mt-3 rounded-[10px] border border-slate-200 bg-white px-4 py-3">
          <p className="text-[14px] font-semibold text-slate-900">
            Noted: this did not save you the trip.
          </p>
          {notResolvedLabel && (
            <p className="mt-0.5 text-[13px] text-slate-600">{notResolvedLabel}</p>
          )}
          {canAskForVisit && (
            <div className="mt-3">
              <p className="mb-2 text-[13px] text-slate-600">
                Pick the days and hours that suit you, and the visit is booked for you.
              </p>
              <AskForVisitLink href={visitHref} />
            </div>
          )}
        </div>
      );
    }

    if (picking) {
      return (
        <div className="mt-3 rounded-[10px] border border-slate-200 bg-white px-4 py-3">
          <p className="text-[14px] font-semibold text-slate-900">What do you still need?</p>
          <div className="mt-2 flex flex-col gap-2">
            {REASONS.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => reportNotResolved(r.value)}
                disabled={reporting}
                className="rounded-[10px] border border-slate-200 bg-white px-3 py-2 text-left text-[14px] text-slate-900 disabled:text-slate-400"
              >
                {r.label}
              </button>
            ))}
          </div>
          {reportError && <p className="mt-2 text-xs text-red-600">{reportError}</p>}
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => setPicking(true)}
        className="mt-2 h-[43px] w-full rounded-[10px] border border-slate-300 bg-white text-[15px] font-semibold text-slate-800"
      >
        This didn&apos;t solve it, I still need to go
      </button>
    );
  }

  // The full-screen frame (Figma step 5) replaces the action bar with the
  // solved banner as soon as the tap succeeds.
  if (resolved && variant === "frame") {
    return (
      <div className="-mx-5 bg-slate-100 px-5 pb-4">
        <div className="flex gap-3 rounded-[14px] bg-brand-tint p-3">
          <span className="mt-0.5 shrink-0 text-brand-dark" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="10" />
              <path d="m8 12 2.6 2.6L16 9" />
            </svg>
          </span>
          <div>
            <p className="text-[15px] font-semibold text-brand-dark">Solved — no trip needed</p>
            <p className="mt-0.5 text-[13px] leading-5 text-brand-dark">
              Thank you, {patientFirstName}. {doctorShortName} can see that the answer solved it.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (resolved) {
    return <span className="text-sm font-semibold text-brand-dark">Resolved</span>;
  }

  if (variant === "frame") {
    if (notResolvedReason) {
      return (
        <div className="sticky bottom-[82px] -mx-5 border-t border-slate-200 bg-white px-5 py-3">
          {renderNotResolvedBlock()}
        </div>
      );
    }

    // The doctor ticked "come in": asking for a visit is the main action.
    if (needsVisit && canAskForVisit) {
      return (
        <div className="sticky bottom-[82px] -mx-5 border-t border-slate-200 bg-white px-5 py-3">
          <p className="mb-2 text-center text-[15px] font-semibold text-slate-900">
            {doctorShortName} asks you to come in
          </p>
          <AskForVisitLink href={visitHref} />
          {/* Once the patient said it did not solve it, the server refuses a confirm, so do not offer one. */}
          {!notResolvedReason && (
            <button
              type="button"
              onClick={confirm}
              disabled={sending}
              className="mt-2 h-[43px] w-full rounded-[10px] border border-slate-300 bg-white text-[15px] font-semibold text-slate-800 disabled:text-slate-400"
            >
              {sending ? "Confirming…" : "This solved it, no trip needed"}
            </button>
          )}
          {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </div>
      );
    }

    return (
      <div className="sticky bottom-[82px] -mx-5 border-t border-slate-200 bg-white px-5 py-3">
        <p className="mb-2 text-[15px] font-semibold text-slate-900">Did this answer solve it?</p>
        <button
          type="button"
          onClick={confirm}
          disabled={sending}
          className="h-[43px] w-full rounded-[10px] bg-brand text-[15px] font-semibold text-white disabled:bg-brand-muted"
        >
          {sending ? "Confirming…" : "This solved it, no trip needed"}
        </button>
        {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        {renderNotResolvedBlock()}
      </div>
    );
  }

  // Card on the home page ("My questions"): the doctor's "come in" tick changes the choices here too.
  if (needsVisit && canAskForVisit) {
    return (
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-semibold text-brand-dark">{doctorShortName} asks you to come in</p>
        <AskForVisitLink href={visitHref} />
        {!notResolvedReason && (
          <button
            type="button"
            onClick={confirm}
            disabled={sending}
            className="rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-800 disabled:text-slate-400"
          >
            {sending ? "Confirming…" : "This solved it, no trip needed"}
          </button>
        )}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  if (notResolvedReason) {
    return renderNotResolvedBlock();
  }

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={confirm}
        disabled={sending}
        className="rounded-xl bg-brand py-2.5 text-sm font-semibold text-white disabled:bg-brand-muted"
      >
        {sending ? "Confirming…" : "This solved it, no trip needed"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {renderNotResolvedBlock()}
    </div>
  );
}
