-- Sprint 3 · D1 (03-build/sprints/sprint-3.md): the doctor's draft reply.
-- Adds 3 nullable columns to questions, so the model is asked once per question:
-- reopening the question shows the saved draft and makes no second call
-- (07-legal/privacy-notice.md: "once per draft"). Existing rows are unchanged.
-- Safe to run twice.

begin;

-- the flag line of the model's reply, for the doctor only; never shown to the patient
alter table questions add column if not exists draft_flag text;

-- the draft reply as the model wrote it; the doctor's sent text is still questions.answer.
-- An empty string means the model was asked and gave nothing usable: it is not asked again.
alter table questions add column if not exists draft_text text;

-- when the model was asked. Set before the call, so two opens at once make one call;
-- cleared again if the call fails, so a later open can try again.
alter table questions add column if not exists draft_created_at timestamptz;

alter table questions drop constraint if exists questions_draft_flag_check;
alter table questions add constraint questions_draft_flag_check
  check (draft_flag is null or draft_flag in ('DANGER', 'NEEDS VISIT', 'NOT FOR THIS DOCTOR', 'NONE'));

commit;
