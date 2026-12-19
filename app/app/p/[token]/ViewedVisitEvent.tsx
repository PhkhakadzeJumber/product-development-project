"use client";

import posthog from "posthog-js";
import { useEffect, useRef } from "react";

type ViewedVisit = {
  question_id: string;
  patient_id: string;
  doctor_id: string;
  days_until_visit: number;
};

// Sprint 3 · B2 · the patient saw a booked visit time. Prefetches never run this effect.
// The server sets visit_viewed_at and returns only visits not seen before, so the event
// fires once per booked visit, however often the page is opened.
export default function ViewedVisitEvent({ token, questionIds }: { token: string; questionIds: string[] }) {
  const requested = useRef(new Set<string>());

  useEffect(() => {
    const ids = questionIds.filter((id) => !requested.current.has(id));
    if (!ids.length) return;
    for (const id of ids) requested.current.add(id);

    async function acknowledge() {
      const res = await fetch("/api/visit-booking", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, question_ids: ids }),
      });
      if (!res.ok) throw new Error("Could not acknowledge viewed visits");

      const { events }: { events: ViewedVisit[] } = await res.json();
      for (const event of events) posthog.capture("patient_views_booked_visit", event);
    }

    void acknowledge().catch(() => {
      for (const id of ids) requested.current.delete(id);
    });
  }, [token, questionIds]);

  return null;
}
