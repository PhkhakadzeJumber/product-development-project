-- Sprint 3 (03-build/sprints/sprint-3.md): booking comes back after a "come in" answer.
-- Adds 7 nullable or defaulted columns to questions. Existing rows keep every value;
-- they only get needs_visit = false and empty visit fields. Safe to run twice.

begin;

-- B1 · the doctor's "come in" tick
alter table questions add column if not exists needs_visit boolean not null default false;

-- B1 · the patient's visit request (one active request per question;
-- "Ask for another time" overwrites it and clears the booked time)
alter table questions add column if not exists visit_requested_at timestamptz;
alter table questions add column if not exists visit_days date[];
alter table questions add column if not exists visit_times_of_day text[] not null default '{}';  -- empty = any time
alter table questions add column if not exists visit_request_source text;

-- B2 · the booked visit, entered on the doctor's link as a day and a time
alter table questions add column if not exists visit_at timestamptz;
alter table questions add column if not exists visit_booked_at timestamptz;

alter table questions drop constraint if exists questions_visit_request_source_check;
alter table questions add constraint questions_visit_request_source_check
  check (visit_request_source is null or visit_request_source in ('doctor_tick', 'not_resolved', 'another_time'));

alter table questions drop constraint if exists questions_visit_times_of_day_check;
alter table questions add constraint questions_visit_times_of_day_check
  check (visit_times_of_day <@ array['morning', 'afternoon', 'evening']::text[]);

-- a visit can only be booked on a request
alter table questions drop constraint if exists questions_visit_at_needs_request_check;
alter table questions add constraint questions_visit_at_needs_request_check
  check (visit_at is null or visit_requested_at is not null);

commit;
