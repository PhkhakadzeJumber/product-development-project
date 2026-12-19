import Link from "next/link";

const TAB = "rounded-lg px-3 py-1.5 text-sm font-semibold";

// The header of the doctor's link, shared by the Questions page and the Visits tab (Sprint 3 · B2).
export default function DoctorHeader({
  token,
  active,
  doctorName,
  specialty,
  visitsWaiting,
}: {
  token: string;
  active: "questions" | "visits";
  doctorName: string;
  specialty: string;
  visitsWaiting: number;
}) {
  const tabClass = (tab: typeof active) =>
    `${TAB} ${tab === active ? "bg-brand-tint text-brand-dark" : "text-slate-500 hover:bg-slate-50"}`;

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4 md:px-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-xl font-bold leading-none text-white">
            +
          </span>
          <span className="text-lg font-bold text-brand-dark">MediBook</span>
        </div>
        <nav className="flex items-center gap-1">
          <Link
            href={`/d/${token}`}
            aria-current={active === "questions" ? "page" : undefined}
            className={tabClass("questions")}
          >
            Questions
          </Link>
          <Link
            href={`/d/${token}/visits`}
            aria-current={active === "visits" ? "page" : undefined}
            className={`${tabClass("visits")} flex items-center gap-1.5`}
          >
            Visits
            {visitsWaiting > 0 && (
              <span className="rounded-full bg-orange-500 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
                {visitsWaiting}
              </span>
            )}
          </Link>
        </nav>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold tracking-wide text-slate-500">
          DOCTOR · PRIVATE LINK
        </span>
        <span className="text-sm font-semibold">
          {doctorName} · {specialty}
        </span>
      </div>
    </header>
  );
}
