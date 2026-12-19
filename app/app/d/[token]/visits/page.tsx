import Link from "next/link";
import { sql } from "@/lib/db";
import { initials, timeAgo } from "@/lib/format";
import {
  daysLabel, isoDays, isPickedTime, longDayLabel, todayInTbilisi, visitDayAndTime, windowsLabel,
} from "@/lib/visits";
import DoctorHeader from "../DoctorHeader";

export const dynamic = "force-dynamic";

type Visit = {
  id: string;
  body: string;
  visit_requested_at: string;
  visit_days: unknown;
  visit_times_of_day: string[] | null;
  visit_at: string | null;
  patient_confirmed_at: string | null;
  first_name: string;
};

function Avatar({ name }: { name: string }) {
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cyan-600 text-sm font-semibold text-white">
      {initials(name)}
    </span>
  );
}

// Sprint 3 · B2 · Figma "S3 7 · Visits": the requests still waiting for a time, then the
// visits booked through MediBook by day. A list, not a timetable: the clinic keeps its own schedule.
export default async function DoctorVisitsPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  const [doctor] = await sql`select id, display_name, specialty from doctors where token = ${token}`;
  if (!doctor) {
    return <p className="p-6 text-center text-slate-600">This link is not valid.</p>;
  }

  // Only this doctor's questions: another doctor's token never reaches them.
  const visits = (await sql`
    select q.id::text as id, q.body, q.visit_requested_at, q.visit_days::text[] as visit_days,
      q.visit_times_of_day, q.visit_at, q.patient_confirmed_at, p.first_name
    from questions q
    join patients p on p.id = q.patient_id
    where q.doctor_id = ${doctor.id} and q.visit_requested_at is not null
    order by q.visit_at asc nulls first, q.visit_requested_at asc`) as Visit[];

  // Longest wait first. A confirmed question can no longer get a time, so it is not waiting.
  const waiting = visits.filter((visit) => !visit.visit_at && !visit.patient_confirmed_at);

  const today = todayInTbilisi();
  const booked = visits
    .filter((visit) => visit.visit_at)
    .map((visit) => ({ ...visit, ...visitDayAndTime(visit.visit_at!) }));
  const upcomingDays = [...new Set(booked.filter((visit) => visit.day >= today).map((visit) => visit.day))];
  const earlier = booked.filter((visit) => visit.day < today).reverse();

  const questionLink = (id: string) => `/d/${token}?q=${id}`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <DoctorHeader
        token={token}
        active="visits"
        doctorName={doctor.display_name}
        specialty={doctor.specialty}
        visitsWaiting={waiting.length}
      />

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 py-6 md:px-8">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Visits</h1>
          <p className="mt-1 text-sm text-slate-500">
            Visits asked for and booked through MediBook, in Tbilisi time. Your clinic&apos;s own schedule is not
            shown here.
          </p>
        </div>

        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Waiting for a time</h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                waiting.length
                  ? "border-orange-300 bg-orange-50 text-orange-700"
                  : "border-slate-200 bg-white text-slate-500"
              }`}
            >
              {waiting.length}
            </span>
          </div>

          {waiting.length === 0 ? (
            <p className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-500">
              No visit request is waiting for a time.
            </p>
          ) : (
            waiting.map((visit) => (
              <Link
                key={visit.id}
                href={questionLink(visit.id)}
                className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 hover:border-brand"
              >
                <div className="flex items-start gap-2.5">
                  <Avatar name={visit.first_name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{visit.first_name}</p>
                    <p className="text-xs text-slate-500">Asked for a visit {timeAgo(visit.visit_requested_at)}</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-brand-dark">Book a time →</span>
                </div>
                <p className="text-sm">
                  Can come on <span className="font-semibold">{daysLabel(isoDays(visit.visit_days))}</span>,{" "}
                  <span className="font-semibold">{windowsLabel(visit.visit_times_of_day ?? [])}</span>
                </p>
                <p className="line-clamp-2 text-xs text-slate-600">{visit.body}</p>
              </Link>
            ))
          )}
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-bold">Booked visits</h2>

          {booked.length === 0 && (
            <p className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm text-slate-500">
              No visit is booked yet. A booked time shows here and on the patient&apos;s link.
            </p>
          )}

          {upcomingDays.map((day) => (
            <div key={day} className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-bold text-brand-dark">
                {longDayLabel(day)}
                {day === today && " · Today"}
              </h3>
              {booked
                .filter((visit) => visit.day === day)
                .map((visit) => (
                  <VisitRow key={visit.id} visit={visit} href={questionLink(visit.id)} />
                ))}
            </div>
          ))}

          {earlier.length > 0 && (
            <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-slate-500">
              <h3 className="text-sm font-bold">Earlier</h3>
              {earlier.map((visit) => (
                <VisitRow key={visit.id} visit={visit} href={questionLink(visit.id)} withDay />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function VisitRow({
  visit,
  href,
  withDay = false,
}: {
  visit: Visit & { day: string; time: string };
  href: string;
  withDay?: boolean;
}) {
  const picked = isPickedTime(visit.day, visit.time, isoDays(visit.visit_days), visit.visit_times_of_day ?? []);
  return (
    <Link href={href} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 hover:border-brand">
      <span className="w-24 shrink-0 text-sm font-bold text-slate-900">
        {withDay && <span className="block text-xs font-semibold text-slate-500">{longDayLabel(visit.day)}</span>}
        {visit.time}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-slate-900">{visit.first_name}</span>
        <span className="line-clamp-2 text-xs text-slate-600">{visit.body}</span>
        {!picked && (
          <span className="mt-1 block text-xs text-orange-700">
            Not one of the times {visit.first_name} picked
          </span>
        )}
      </span>
      <span className="shrink-0 text-xs font-semibold text-brand-dark">Question →</span>
    </Link>
  );
}
