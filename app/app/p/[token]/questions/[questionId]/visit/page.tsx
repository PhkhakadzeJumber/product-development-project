import Link from "next/link";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { initials } from "@/lib/format";
import { nextWorkingDays } from "@/lib/visits";
import VisitRequestForm from "./VisitRequestForm";

export const dynamic = "force-dynamic";

// Sprint 3 · B1 · Figma "S3 2 · Pick the days that suit you (patient)".
export default async function VisitRequestPage({
  params,
}: {
  params: Promise<{ token: string; questionId: string }>;
}) {
  const { token, questionId } = await params;
  const answerPage = `/p/${token}/questions/${questionId}`;

  const [row] = await sql`
    select d.display_name as doctor_name, d.specialty, q.answer, q.patient_confirmed_at,
      q.needs_visit, q.not_resolved_reason, q.visit_requested_at, q.visit_at
    from patients p
    join doctors d on d.id = p.doctor_id
    join questions q on q.patient_id = p.id and q.id::text = ${questionId}
    where p.token = ${token}`;

  if (!row) {
    return <p className="p-6 text-center text-slate-600">This link is not valid.</p>;
  }

  // Same rule as the save route: only after a "come in" answer or a book_visit
  // report, once per question, or again after a booked time ("Ask for another time").
  const firstRequest = !row.visit_requested_at && (row.needs_visit || row.not_resolved_reason === "book_visit");
  const anotherTime = Boolean(row.visit_at);
  if (!row.answer || row.patient_confirmed_at || !(firstRequest || anotherTime)) {
    redirect(answerPage);
  }

  return (
    <div className="flex flex-1 flex-col bg-slate-100 px-5 pt-[51px]">
      <Link href={answerPage} className="flex w-fit items-center gap-1 text-[15px] font-semibold text-brand-dark">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Your answer
      </Link>

      <h1 className="mt-3 text-[20px] font-bold text-slate-900">
        {anotherTime ? "Ask for another time" : "Ask for a visit"}
      </h1>

      <div className="mt-3 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pink-600 text-sm font-semibold text-white">
          {initials(row.doctor_name)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-slate-900">{row.doctor_name}</p>
          <p className="truncate text-[13px] text-slate-500">{row.specialty}</p>
        </div>
      </div>

      <VisitRequestForm token={token} questionId={questionId} days={nextWorkingDays()} />
    </div>
  );
}
