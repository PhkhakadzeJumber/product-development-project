import Link from "next/link";
import { sql } from "@/lib/db";
import { clockTime, doctorShortName, initials, timeAgo } from "@/lib/format";
import { daysLabel, isoDays, windowsLabel } from "@/lib/visits";
import OpensDoctorListEvent from "./OpensDoctorListEvent";
import ConfirmResolutionButton from "./ConfirmResolutionButton";
import ViewedAnswersEvent from "./ViewedAnswersEvent";
import ViewedVisitEvent from "./ViewedVisitEvent";
import YourVisit from "./YourVisit";

export const dynamic = "force-dynamic";

const SOURCES = ["demo_invite", "clinic_referral"];

type Question = {
  id: string;
  body: string;
  created_at: string;
  answer: string | null;
  answered_at: string | null;
  patient_confirmed_at: string | null;
  patient_viewed_at: string | null;
  not_resolved_reason: string | null;
  needs_visit: boolean;
  visit_requested_at: string | null;
  visit_days: unknown;
  visit_times_of_day: string[] | null;
  visit_at: string | null;
  visit_viewed_at: string | null;
};

// S2 · Gela opens his link and finds his doctor (Figma frame "MVP 1 · Your doctor").
export default async function PatientHome({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ src?: string }>;
}) {
  const { token } = await params;
  const { src } = await searchParams;

  const [row] = await sql`
    select p.id as patient_id, p.first_name, d.id as doctor_id, d.display_name, d.specialty
    from patients p
    join doctors d on d.id = p.doctor_id
    where p.token = ${token}`;

  if (!row) {
    return <p className="p-6 text-center text-slate-600">This link is not valid.</p>;
  }

  const doctorName: string = row.display_name;
  const source = src && SOURCES.includes(src) ? src : "other";

  const questions = (await sql`
    select id::text as id, body, created_at, answer, answered_at, patient_confirmed_at, patient_viewed_at, not_resolved_reason,
      needs_visit, visit_requested_at, visit_days::text[] as visit_days, visit_times_of_day, visit_at, visit_viewed_at
    from questions
    where patient_id = ${row.patient_id}
    order by created_at desc, id desc`) as Question[];

  return (
    <div className="flex flex-col gap-4 px-5 py-5">
      <OpensDoctorListEvent patientId={row.patient_id} source={source} />

      <span className="flex w-fit items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1.5 text-sm font-semibold text-brand-dark">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </svg>
        Opened from your clinic&apos;s link
      </span>

      <div>
        <h1 className="text-3xl font-bold leading-tight">Hello, {row.first_name}</h1>
        <p className="mt-1 text-slate-500">
          This is your own doctor. Ask what changed since your last visit — no trip needed.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pink-600 font-semibold text-white">
            {initials(doctorName)}
          </span>
          <div>
            <p className="font-semibold">{doctorName}</p>
            <p className="text-sm text-slate-500">{row.specialty}</p>
          </div>
        </div>
        <Link
          href={`/p/${token}/ask`}
          className="rounded-xl bg-brand-tint py-3 text-center font-semibold text-brand-dark"
        >
          Ask a question
        </Link>
      </div>

      <ViewedAnswersEvent
        token={token}
        questionIds={questions.filter((question) => question.answer && !question.patient_viewed_at).map((question) => question.id)}
      />

      {/* Sprint 3 · B2: patient_views_booked_visit, once per booked visit shown on a card below. */}
      <ViewedVisitEvent
        token={token}
        questionIds={questions.filter((question) => question.visit_at && !question.visit_viewed_at).map((question) => question.id)}
      />

      {/* S5 and S1 · Gela reads the answer, then confirms it (Figma MVP frames for "My questions" and "Resolved"). */}
      <section id="my-questions" className="flex scroll-mt-4 flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">My questions</h2>
          <span className="rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand-dark">
            {questions.length} {questions.length === 1 ? "question" : "questions"}
          </span>
        </div>

        {questions.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-500">
            No questions yet. Ask your doctor when something changes.
          </p>
        ) : (
          questions.map((question) => (
            <article
              key={question.id}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="whitespace-pre-wrap text-sm text-slate-800">{question.body}</p>
                <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                  {clockTime(question.created_at)}
                </span>
              </div>
              <p className="text-xs text-slate-500">Asked {timeAgo(question.created_at)}</p>

              {question.answer ? (
                <div className="flex flex-col gap-3 rounded-xl border border-brand-soft bg-brand-tint p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold tracking-wide text-brand-dark">
                      YOUR DOCTOR&apos;S ANSWER · {clockTime(question.answered_at!)}
                    </p>
                    {question.patient_confirmed_at && (
                      <span className="rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">
                        Resolved
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-brand-dark">{question.answer}</p>
                  <Link
                    href={`/p/${token}/questions/${question.id}`}
                    className="w-fit text-xs font-semibold text-brand-dark"
                  >
                    {question.patient_confirmed_at ? "View answer" : "Read answer"} →
                  </Link>
                  {/* Sprint 3 · B2: the booked time replaces the "Visit requested" box (Figma "S3 4", "S3 4b"). */}
                  {question.visit_at && (
                    <YourVisit
                      token={token}
                      questionId={question.id}
                      visitAt={question.visit_at}
                      days={isoDays(question.visit_days)}
                      windows={question.visit_times_of_day ?? []}
                      confirmed={Boolean(question.patient_confirmed_at)}
                      variant="card"
                    />
                  )}
                  {/* Sprint 3 · B1: same choices as the full answer page. */}
                  {question.visit_requested_at && !question.visit_at ? (
                    <p className="rounded-xl border border-brand-soft bg-white p-3 text-sm font-semibold text-brand-dark">
                      ✓ Visit requested — {daysLabel(isoDays(question.visit_days))} ·{" "}
                      {windowsLabel(question.visit_times_of_day ?? [])}
                      <span className="mt-0.5 block text-xs font-normal">Your visit time appears here within a day.</span>
                    </p>
                  ) : (
                    !question.patient_confirmed_at && (
                      <ConfirmResolutionButton
                        token={token}
                        questionId={question.id}
                        doctorShortName={doctorShortName(doctorName)}
                        initialNotResolvedReason={question.not_resolved_reason}
                        needsVisit={question.needs_visit}
                        visitRequested={Boolean(question.visit_requested_at)}
                      />
                    )
                  )}
                </div>
              ) : (
                <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-500">
                  Waiting for your doctor
                </p>
              )}
            </article>
          ))
        )}
      </section>
    </div>
  );
}
