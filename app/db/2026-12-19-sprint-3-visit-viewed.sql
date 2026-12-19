-- Sprint 3 · B2: when the patient first saw their booked visit time, so that
-- patient_views_booked_visit fires once per booked visit (like patient_viewed_at for answers).
-- One nullable column; existing rows are unchanged. Safe to run twice.
-- "Ask for another time" clears it together with visit_at.

alter table questions add column if not exists visit_viewed_at timestamptz;
