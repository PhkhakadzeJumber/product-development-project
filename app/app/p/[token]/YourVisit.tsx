import Link from "next/link";
import { isPickedTime, visitDayAndTime, visitLabel } from "@/lib/visits";

// Sprint 3 · B2 · Figma "S3 4" and "S3 4b": the booked visit on the patient's answer page
// ("frame") and on the home page cards ("card"). Weekday, date and hour, in Tbilisi time.
// A time outside the days or hours the patient picked is marked, with a way to ask again.
export default function YourVisit({
  token,
  questionId,
  visitAt,
  days,
  windows,
  confirmed,
  variant,
}: {
  token: string;
  questionId: string;
  visitAt: string | Date;
  days: string[];
  windows: string[];
  confirmed: boolean;
  variant: "card" | "frame";
}) {
  const { day, time } = visitDayAndTime(visitAt);
  const picked = isPickedTime(day, time, days, windows);
  // The picker only opens while the question is not confirmed (B1's rule).
  const askAgain = !picked && !confirmed;
  const frame = variant === "frame";

  return (
    <section
      className={
        frame
          ? "mt-4 flex gap-3 rounded-[14px] border border-brand-soft bg-brand-tint p-3"
          : "flex gap-2.5 rounded-xl border border-brand-soft bg-white p-3"
      }
    >
      <span className="mt-0.5 shrink-0 text-brand-dark" aria-hidden="true">
        <svg width={frame ? 24 : 20} height={frame ? 24 : 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className={`font-semibold text-brand-dark ${frame ? "text-[15px]" : "text-sm"}`}>
          Your visit: {visitLabel(visitAt)}
        </p>
        <p className={`mt-0.5 text-brand-dark ${frame ? "text-[13px] leading-5" : "text-xs"}`}>
          Booked for you · Tbilisi time
        </p>
        {!picked && (
          <p className={`mt-2 font-semibold text-orange-700 ${frame ? "text-[13px]" : "text-xs"}`}>
            Not one of the times you picked
          </p>
        )}
        {askAgain && (
          <Link
            href={`/p/${token}/questions/${questionId}/visit`}
            className={`mt-2 flex w-full items-center justify-center border border-brand bg-white font-semibold text-brand-dark ${
              frame ? "h-[43px] rounded-[10px] text-[15px]" : "rounded-xl py-2.5 text-sm"
            }`}
          >
            Ask for another time
          </Link>
        )}
      </div>
    </section>
  );
}
