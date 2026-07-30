create type public.lesson_attempt_status as enum (
  'in_progress',
  'completed',
  'failed',
  'abandoned'
);

create type public.attempt_question_status as enum (
  'pending',
  'correct',
  'incorrect'
);

create table public.learner_stats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  total_xp integer not null default 0 check (total_xp >= 0),
  current_streak integer not null default 0 check (current_streak >= 0),
  last_activity_date date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completion_count integer not null default 1 check (completion_count > 0),
  best_accuracy smallint not null check (best_accuracy between 0 and 100),
  total_xp_earned integer not null default 0 check (total_xp_earned >= 0),
  first_completed_at timestamptz not null default timezone('utc', now()),
  latest_completed_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, lesson_id)
);

create table public.lesson_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  status public.lesson_attempt_status not null default 'in_progress',
  initial_lives smallint not null default 3 check (initial_lives between 1 and 10),
  lives_remaining smallint not null default 3 check (lives_remaining between 0 and 10),
  lives_lost smallint not null default 0 check (lives_lost between 0 and 10),
  total_answers integer not null default 0 check (total_answers >= 0),
  correct_answers integer not null default 0 check (correct_answers >= 0),
  accuracy smallint check (accuracy is null or accuracy between 0 and 100),
  elapsed_seconds integer check (elapsed_seconds is null or elapsed_seconds >= 0),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  started_at timestamptz not null default timezone('utc', now()),
  ended_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint lesson_attempt_lives_are_consistent check (
    lives_remaining + lives_lost = initial_lives
  ),
  constraint lesson_attempt_answer_counts_are_consistent check (
    correct_answers <= total_answers
  ),
  constraint lesson_attempt_end_state_is_consistent check (
    (status = 'in_progress' and ended_at is null)
    or (status <> 'in_progress' and ended_at is not null)
  )
);

create unique index lesson_attempts_one_active_per_learner
on public.lesson_attempts (user_id)
where status = 'in_progress';

create index lesson_attempts_user_started_idx
on public.lesson_attempts (user_id, started_at desc);

create index lesson_attempts_lesson_idx
on public.lesson_attempts (lesson_id);

create table public.attempt_questions (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null
    references public.lesson_attempts (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  queue_position integer not null check (queue_position >= 0),
  occurrence smallint not null default 1 check (occurrence > 0),
  status public.attempt_question_status not null default 'pending',
  answered_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  unique (attempt_id, queue_position),
  constraint attempt_question_answer_state_is_consistent check (
    (status = 'pending' and answered_at is null)
    or (status <> 'pending' and answered_at is not null)
  )
);

create index attempt_questions_pending_queue_idx
on public.attempt_questions (attempt_id, status, queue_position);

create table public.answer_events (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null
    references public.lesson_attempts (id) on delete cascade,
  attempt_question_id uuid not null
    references public.attempt_questions (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  answer_option_id uuid not null
    references public.answer_options (id) on delete restrict,
  is_correct boolean not null,
  response_time_ms integer check (
    response_time_ms is null or response_time_ms between 0 and 3600000
  ),
  hint_used boolean not null default false,
  roman_support_used boolean not null default false,
  lives_lost smallint not null default 0 check (lives_lost in (0, 1)),
  created_at timestamptz not null default timezone('utc', now())
);

create index answer_events_attempt_created_idx
on public.answer_events (attempt_id, created_at, id);

create table public.story_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  story_id uuid not null references public.stories (id) on delete cascade,
  completion_count integer not null default 1 check (completion_count > 0),
  best_accuracy smallint not null check (best_accuracy between 0 and 100),
  first_completed_at timestamptz not null default timezone('utc', now()),
  latest_completed_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, story_id)
);

create table public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  lesson_attempt_id uuid not null unique
    references public.lesson_attempts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  assessment_id uuid not null
    references public.assessments (id) on delete cascade,
  passed boolean not null,
  accuracy smallint not null check (accuracy between 0 and 100),
  weak_areas public.skill_area[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now())
);

create index assessment_attempts_user_created_idx
on public.assessment_attempts (user_id, created_at desc);

create trigger learner_stats_set_updated_at
before update on public.learner_stats
for each row execute function private.set_updated_at();

create trigger lesson_progress_set_updated_at
before update on public.lesson_progress
for each row execute function private.set_updated_at();

create trigger lesson_attempts_set_updated_at
before update on public.lesson_attempts
for each row execute function private.set_updated_at();

create trigger story_progress_set_updated_at
before update on public.story_progress
for each row execute function private.set_updated_at();

alter table public.learner_stats enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.lesson_attempts enable row level security;
alter table public.attempt_questions enable row level security;
alter table public.answer_events enable row level security;
alter table public.story_progress enable row level security;
alter table public.assessment_attempts enable row level security;

revoke all on table
  public.learner_stats,
  public.lesson_progress,
  public.lesson_attempts,
  public.attempt_questions,
  public.answer_events,
  public.story_progress,
  public.assessment_attempts
from anon, authenticated;

grant select on table
  public.learner_stats,
  public.lesson_progress,
  public.lesson_attempts,
  public.attempt_questions,
  public.answer_events,
  public.story_progress,
  public.assessment_attempts
to authenticated;

create policy "Learners can read their own stats"
on public.learner_stats for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Admins can read learner stats"
on public.learner_stats for select to authenticated
using ((select private.is_admin()));

create policy "Learners can read their own lesson progress"
on public.lesson_progress for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Admins can read lesson progress"
on public.lesson_progress for select to authenticated
using ((select private.is_admin()));

create policy "Learners can read their own lesson attempts"
on public.lesson_attempts for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Admins can read lesson attempts"
on public.lesson_attempts for select to authenticated
using ((select private.is_admin()));

create policy "Learners can read their own attempt questions"
on public.attempt_questions for select to authenticated
using (
  exists (
    select 1
    from public.lesson_attempts as attempt
    where attempt.id = public.attempt_questions.attempt_id
      and attempt.user_id = (select auth.uid())
  )
);

create policy "Admins can read attempt questions"
on public.attempt_questions for select to authenticated
using ((select private.is_admin()));

create policy "Learners can read their own answer events"
on public.answer_events for select to authenticated
using (
  exists (
    select 1
    from public.lesson_attempts as attempt
    where attempt.id = public.answer_events.attempt_id
      and attempt.user_id = (select auth.uid())
  )
);

create policy "Admins can read answer events"
on public.answer_events for select to authenticated
using ((select private.is_admin()));

create policy "Learners can read their own story progress"
on public.story_progress for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Admins can read story progress"
on public.story_progress for select to authenticated
using ((select private.is_admin()));

create policy "Learners can read their own assessment attempts"
on public.assessment_attempts for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Admins can read assessment attempts"
on public.assessment_attempts for select to authenticated
using ((select private.is_admin()));

create or replace function public.start_lesson_attempt(target_lesson_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  viewer_id uuid := (select auth.uid());
  new_attempt_id uuid;
  maximum_lives smallint := 3;
  exercise_count integer;
  target_track_id uuid;
  target_section_order integer;
  target_unit_order integer;
  target_lesson_order integer;
begin
  if viewer_id is null then
    raise exception 'Sign in before starting a lesson.'
      using errcode = 'insufficient_privilege';
  end if;

  if not exists (
    select 1
    from public.learner_profiles as profile
    where profile.id = viewer_id
      and profile.onboarding_completed_at is not null
  ) then
    raise exception 'Complete onboarding before starting a lesson.'
      using errcode = 'insufficient_privilege';
  end if;

  select
    track.id,
    section.sort_order,
    unit.sort_order,
    lesson.sort_order
  into
    target_track_id,
    target_section_order,
    target_unit_order,
    target_lesson_order
  from public.lessons as lesson
  join public.units as unit on unit.id = lesson.unit_id
  join public.sections as section on section.id = unit.section_id
  join public.tracks as track on track.id = section.track_id
  where lesson.id = target_lesson_id
    and lesson.status = 'published'
    and unit.status = 'published'
    and section.status = 'published'
    and track.status = 'published';

  if target_track_id is null then
    raise exception 'That lesson is unavailable.'
      using errcode = 'invalid_parameter_value';
  end if;

  if not exists (
    select 1
    from public.lesson_progress as progress
    where progress.user_id = viewer_id
      and progress.lesson_id = target_lesson_id
  ) and exists (
    select 1
    from public.lessons as earlier_lesson
    join public.units as earlier_unit on earlier_unit.id = earlier_lesson.unit_id
    join public.sections as earlier_section
      on earlier_section.id = earlier_unit.section_id
    where earlier_section.track_id = target_track_id
      and earlier_lesson.status = 'published'
      and earlier_unit.status = 'published'
      and earlier_section.status = 'published'
      and (
        earlier_section.sort_order,
        earlier_unit.sort_order,
        earlier_lesson.sort_order
      ) < (
        target_section_order,
        target_unit_order,
        target_lesson_order
      )
      and not exists (
        select 1
        from public.lesson_progress as earlier_progress
        where earlier_progress.user_id = viewer_id
          and earlier_progress.lesson_id = earlier_lesson.id
      )
  ) then
    raise exception 'Complete the previous lesson first.'
      using errcode = 'insufficient_privilege';
  end if;

  select coalesce(assessment.max_lives, 3)
  into maximum_lives
  from public.lessons as lesson
  left join public.assessments as assessment
    on assessment.lesson_id = lesson.id
    and assessment.status = 'published'
  where lesson.id = target_lesson_id;

  update public.lesson_attempts
  set
    status = 'abandoned',
    ended_at = timezone('utc', now()),
    elapsed_seconds = greatest(
      0,
      extract(epoch from timezone('utc', now()) - started_at)::integer
    )
  where user_id = viewer_id
    and status = 'in_progress';

  insert into public.lesson_attempts (
    user_id,
    lesson_id,
    initial_lives,
    lives_remaining
  )
  values (
    viewer_id,
    target_lesson_id,
    maximum_lives,
    maximum_lives
  )
  returning id into new_attempt_id;

  insert into public.attempt_questions (
    attempt_id,
    exercise_id,
    queue_position
  )
  select
    new_attempt_id,
    exercise.id,
    row_number() over (order by exercise.sort_order, exercise.id)::integer - 1
  from public.exercises as exercise
  where exercise.lesson_id = target_lesson_id
    and exercise.status = 'published'
  order by exercise.sort_order, exercise.id;

  get diagnostics exercise_count = row_count;

  if exercise_count = 0 then
    raise exception 'That lesson has no published questions.'
      using errcode = 'invalid_parameter_value';
  end if;

  return new_attempt_id;
end;
$$;

revoke all on function public.start_lesson_attempt(uuid) from public;
grant execute on function public.start_lesson_attempt(uuid) to authenticated;

create or replace function public.submit_lesson_answer(
  target_attempt_id uuid,
  target_exercise_id uuid,
  target_answer_option_id uuid,
  response_time_ms integer default null,
  used_hint boolean default false,
  used_roman_support boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  viewer_id uuid := (select auth.uid());
  attempt_owner_id uuid;
  attempt_lesson_id uuid;
  attempt_status public.lesson_attempt_status;
  attempt_started_at timestamptz;
  attempt_lives smallint;
  attempt_correct integer;
  attempt_total integer;
  question_id uuid;
  question_occurrence smallint;
  selected_is_correct boolean;
  selected_feedback text;
  correct_answer text;
  remaining_lives smallint;
  result_status public.lesson_attempt_status :=
    'in_progress'::public.lesson_attempt_status;
  calculated_accuracy smallint;
  calculated_elapsed integer;
  earned_xp integer := 0;
  lesson_reward integer;
  first_completion boolean;
  current_assessment_id uuid;
  passing_percentage smallint;
  weak_skill_areas public.skill_area[] := '{}'::public.skill_area[];
begin
  if viewer_id is null then
    raise exception 'Sign in before answering.'
      using errcode = 'insufficient_privilege';
  end if;

  select
    attempt.user_id,
    attempt.lesson_id,
    attempt.status,
    attempt.started_at,
    attempt.lives_remaining,
    attempt.correct_answers,
    attempt.total_answers
  into
    attempt_owner_id,
    attempt_lesson_id,
    attempt_status,
    attempt_started_at,
    attempt_lives,
    attempt_correct,
    attempt_total
  from public.lesson_attempts as attempt
  where attempt.id = target_attempt_id
  for update;

  if attempt_owner_id is null or attempt_owner_id <> viewer_id then
    raise exception 'That lesson attempt is unavailable.'
      using errcode = 'insufficient_privilege';
  end if;

  if attempt_status <> 'in_progress' then
    raise exception 'That lesson attempt has already ended.'
      using errcode = 'invalid_parameter_value';
  end if;

  select question.id, question.occurrence
  into question_id, question_occurrence
  from public.attempt_questions as question
  where question.attempt_id = target_attempt_id
    and question.status = 'pending'
  order by question.queue_position
  limit 1
  for update;

  if question_id is null then
    raise exception 'That attempt has no unanswered question.'
      using errcode = 'invalid_parameter_value';
  end if;

  if not exists (
    select 1
    from public.attempt_questions as question
    where question.id = question_id
      and question.exercise_id = target_exercise_id
  ) then
    raise exception 'Answer the current question before continuing.'
      using errcode = 'invalid_parameter_value';
  end if;

  select answer.is_correct, answer.feedback
  into selected_is_correct, selected_feedback
  from public.answer_options as answer
  where answer.id = target_answer_option_id
    and answer.exercise_id = target_exercise_id;

  if selected_is_correct is null then
    raise exception 'That answer is unavailable.'
      using errcode = 'invalid_parameter_value';
  end if;

  select coalesce(answer.urdu_text, answer.english_text, answer.roman_urdu)
  into correct_answer
  from public.answer_options as answer
  where answer.exercise_id = target_exercise_id
    and answer.is_correct
  order by answer.sort_order
  limit 1;

  update public.attempt_questions
  set
    status = case
      when selected_is_correct then 'correct'::public.attempt_question_status
      else 'incorrect'::public.attempt_question_status
    end,
    answered_at = timezone('utc', now())
  where id = question_id;

  remaining_lives := attempt_lives - case when selected_is_correct then 0 else 1 end;

  insert into public.answer_events (
    attempt_id,
    attempt_question_id,
    exercise_id,
    answer_option_id,
    is_correct,
    response_time_ms,
    hint_used,
    roman_support_used,
    lives_lost
  )
  values (
    target_attempt_id,
    question_id,
    target_exercise_id,
    target_answer_option_id,
    selected_is_correct,
    response_time_ms,
    used_hint,
    used_roman_support,
    case when selected_is_correct then 0 else 1 end
  );

  if not selected_is_correct and remaining_lives > 0 then
    insert into public.attempt_questions (
      attempt_id,
      exercise_id,
      queue_position,
      occurrence
    )
    select
      target_attempt_id,
      target_exercise_id,
      coalesce(max(question.queue_position), -1) + 1,
      question_occurrence + 1
    from public.attempt_questions as question
    where question.attempt_id = target_attempt_id;
  end if;

  if remaining_lives = 0 then
    result_status := 'failed'::public.lesson_attempt_status;
  elsif selected_is_correct and not exists (
    select 1
    from public.attempt_questions as question
    where question.attempt_id = target_attempt_id
      and question.status = 'pending'
  ) then
    result_status := 'completed'::public.lesson_attempt_status;
  end if;

  calculated_accuracy := round(
    ((attempt_correct + case when selected_is_correct then 1 else 0 end)::numeric
      / (attempt_total + 1)::numeric) * 100
  )::smallint;

  select assessment.id, assessment.passing_percentage
  into current_assessment_id, passing_percentage
  from public.assessments as assessment
  where assessment.lesson_id = attempt_lesson_id
    and assessment.status = 'published';

  if result_status = 'completed'
    and current_assessment_id is not null
    and calculated_accuracy < passing_percentage
  then
    result_status := 'failed'::public.lesson_attempt_status;
  end if;

  if result_status = 'in_progress' then
    update public.lesson_attempts
    set
      lives_remaining = remaining_lives,
      lives_lost = initial_lives - remaining_lives,
      total_answers = attempt_total + 1,
      correct_answers = attempt_correct + case when selected_is_correct then 1 else 0 end
    where id = target_attempt_id;
  else
    calculated_elapsed := greatest(
      0,
      extract(epoch from timezone('utc', now()) - attempt_started_at)::integer
    );

    select lesson.xp_reward
    into lesson_reward
    from public.lessons as lesson
    where lesson.id = attempt_lesson_id;

    first_completion := not exists (
      select 1
      from public.lesson_progress as progress
      where progress.user_id = viewer_id
        and progress.lesson_id = attempt_lesson_id
    );

    if result_status = 'completed' and first_completion then
      earned_xp := lesson_reward;
    end if;

    update public.lesson_attempts
    set
      status = result_status,
      lives_remaining = remaining_lives,
      lives_lost = initial_lives - remaining_lives,
      total_answers = attempt_total + 1,
      correct_answers = attempt_correct + case when selected_is_correct then 1 else 0 end,
      accuracy = calculated_accuracy,
      elapsed_seconds = calculated_elapsed,
      xp_earned = earned_xp,
      ended_at = timezone('utc', now())
    where id = target_attempt_id;

    if result_status = 'completed' then
      insert into public.lesson_progress (
        user_id,
        lesson_id,
        best_accuracy,
        total_xp_earned
      )
      values (
        viewer_id,
        attempt_lesson_id,
        calculated_accuracy,
        earned_xp
      )
      on conflict (user_id, lesson_id) do update set
        completion_count = public.lesson_progress.completion_count + 1,
        best_accuracy = greatest(
          public.lesson_progress.best_accuracy,
          excluded.best_accuracy
        ),
        total_xp_earned = public.lesson_progress.total_xp_earned + excluded.total_xp_earned,
        latest_completed_at = timezone('utc', now());

      insert into public.learner_stats (
        user_id,
        total_xp,
        last_activity_date
      )
      values (
        viewer_id,
        earned_xp,
        current_date
      )
      on conflict (user_id) do update set
        total_xp = public.learner_stats.total_xp + excluded.total_xp,
        last_activity_date = excluded.last_activity_date;

      insert into public.story_progress (
        user_id,
        story_id,
        best_accuracy
      )
      select
        viewer_id,
        story.id,
        calculated_accuracy
      from public.stories as story
      where story.lesson_id = attempt_lesson_id
        and story.status = 'published'
      on conflict (user_id, story_id) do update set
        completion_count = public.story_progress.completion_count + 1,
        best_accuracy = greatest(
          public.story_progress.best_accuracy,
          excluded.best_accuracy
        ),
        latest_completed_at = timezone('utc', now());
    end if;

    if current_assessment_id is not null then
      if result_status = 'failed' then
        select coalesce(array_agg(coverage.skill_area order by coverage.weight desc), '{}')
        into weak_skill_areas
        from public.assessment_coverage as coverage
        where coverage.assessment_id = current_assessment_id;
      end if;

      insert into public.assessment_attempts (
        lesson_attempt_id,
        user_id,
        assessment_id,
        passed,
        accuracy,
        weak_areas
      )
      values (
        target_attempt_id,
        viewer_id,
        current_assessment_id,
        result_status = 'completed' and calculated_accuracy >= passing_percentage,
        calculated_accuracy,
        weak_skill_areas
      );
    end if;
  end if;

  return jsonb_build_object(
    'correct', selected_is_correct,
    'correctAnswer', correct_answer,
    'feedback', coalesce(
      selected_feedback,
      case
        when selected_is_correct then 'Nice work — that is correct.'
        else 'Not quite. Review the answer and try it again later.'
      end
    ),
    'livesRemaining', remaining_lives,
    'status', result_status,
    'accuracy', case when result_status = 'in_progress' then null else calculated_accuracy end,
    'xpEarned', earned_xp
  );
end;
$$;

revoke all on function public.submit_lesson_answer(
  uuid,
  uuid,
  uuid,
  integer,
  boolean,
  boolean
) from public;
grant execute on function public.submit_lesson_answer(
  uuid,
  uuid,
  uuid,
  integer,
  boolean,
  boolean
) to authenticated;

create or replace function public.get_lesson_attempt_snapshot(target_attempt_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  viewer_id uuid := (select auth.uid());
  snapshot jsonb;
begin
  if viewer_id is null then
    raise exception 'Sign in to view a lesson attempt.'
      using errcode = 'insufficient_privilege';
  end if;

  select jsonb_build_object(
    'attemptId', attempt.id,
    'status', attempt.status,
    'livesRemaining', attempt.lives_remaining,
    'initialLives', attempt.initial_lives,
    'livesLost', attempt.lives_lost,
    'totalAnswers', attempt.total_answers,
    'correctAnswers', attempt.correct_answers,
    'accuracy', attempt.accuracy,
    'elapsedSeconds', attempt.elapsed_seconds,
    'xpEarned', attempt.xp_earned,
    'lesson', jsonb_build_object(
      'id', lesson.id,
      'title', lesson.title,
      'urduTitle', lesson.urdu_title,
      'kind', lesson.lesson_kind,
      'objective', lesson.objective,
      'romanSupportAllowed', lesson.lesson_kind <> 'boss'
    ),
    'progress', jsonb_build_object(
      'answeredCount', (
        select count(*)
        from public.attempt_questions as answered_question
        where answered_question.attempt_id = attempt.id
          and answered_question.status <> 'pending'
      ),
      'queueTotal', (
        select count(*)
        from public.attempt_questions as queued_question
        where queued_question.attempt_id = attempt.id
      ),
      'originalQuestionCount', (
        select count(*)
        from public.exercises as original_exercise
        where original_exercise.lesson_id = lesson.id
          and original_exercise.status = 'published'
      )
    ),
    'currentQuestion', (
      select jsonb_build_object(
        'id', exercise.id,
        'type', exercise.exercise_type,
        'promptUrdu', exercise.prompt_urdu,
        'promptRomanUrdu', exercise.prompt_roman_urdu,
        'promptEnglish', exercise.prompt_english,
        'instructions', exercise.instructions,
        'transcript', coalesce(exercise.prompt_urdu, exercise.prompt_english),
        'options', (
          select jsonb_agg(
            jsonb_build_object(
              'id', answer.id,
              'urduText', answer.urdu_text,
              'romanUrdu', answer.roman_urdu,
              'englishText', answer.english_text
            )
            order by answer.sort_order
          )
          from public.answer_options as answer
          where answer.exercise_id = exercise.id
        )
      )
      from public.attempt_questions as current_question
      join public.exercises as exercise
        on exercise.id = current_question.exercise_id
      where current_question.attempt_id = attempt.id
        and current_question.status = 'pending'
      order by current_question.queue_position
      limit 1
    ),
    'lastFeedback', (
      select jsonb_build_object(
        'correct', event.is_correct,
        'selectedAnswer', coalesce(
          selected_answer.urdu_text,
          selected_answer.english_text,
          selected_answer.roman_urdu
        ),
        'correctAnswer', (
          select coalesce(
            correct_option.urdu_text,
            correct_option.english_text,
            correct_option.roman_urdu
          )
          from public.answer_options as correct_option
          where correct_option.exercise_id = event.exercise_id
            and correct_option.is_correct
          order by correct_option.sort_order
          limit 1
        ),
        'feedback', coalesce(
          selected_answer.feedback,
          case
            when event.is_correct then 'Nice work — that is correct.'
            else 'Not quite. Review the answer and try it again later.'
          end
        )
      )
      from public.answer_events as event
      join public.answer_options as selected_answer
        on selected_answer.id = event.answer_option_id
      where event.attempt_id = attempt.id
      order by event.created_at desc, event.id desc
      limit 1
    ),
    'failureGuidance', (
      select assessment.failure_guidance
      from public.assessments as assessment
      where assessment.lesson_id = lesson.id
        and assessment.status = 'published'
      limit 1
    )
  )
  into snapshot
  from public.lesson_attempts as attempt
  join public.lessons as lesson on lesson.id = attempt.lesson_id
  where attempt.id = target_attempt_id
    and attempt.user_id = viewer_id;

  if snapshot is null then
    raise exception 'That lesson attempt is unavailable.'
      using errcode = 'insufficient_privilege';
  end if;

  return snapshot;
end;
$$;

revoke all on function public.get_lesson_attempt_snapshot(uuid) from public;
grant execute on function public.get_lesson_attempt_snapshot(uuid) to authenticated;

comment on table public.lesson_attempts is
  'Server-authoritative lesson runs. Browser clients may read their own attempts but may only mutate them through authenticated RPCs.';

comment on table public.answer_events is
  'Immutable analytics events for every submitted answer, including timing, support use, correctness, and life loss.';

comment on function public.start_lesson_attempt(uuid) is
  'Starts a three-life attempt only when the authenticated learner has unlocked the lesson.';

comment on function public.submit_lesson_answer(uuid, uuid, uuid, integer, boolean, boolean) is
  'Grades one current answer against protected answer keys, updates lives, requeues mistakes, awards first-completion XP, and records progress.';
