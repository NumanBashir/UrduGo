begin;

create extension if not exists pgtap with schema extensions;

select plan(18);

create function pg_temp.submit_test_answer(attempt_id uuid, exercise_id uuid, option_id uuid, response_ms integer default 0, hint boolean default false, roman boolean default false) returns jsonb language sql as $$
select public.submit_exercise_answer(attempt_id,(select id from public.attempt_questions where attempt_questions.attempt_id=submit_test_answer.attempt_id and status='pending' order by queue_position limit 1),jsonb_build_object('optionId',option_id),response_ms,hint,roman);
$$;


insert into auth.users (id, email, raw_user_meta_data)
values
  (
    '00000000-0000-4000-8000-000000000201',
    'progress-one@urdugo.test',
    '{"full_name":"Progress One"}'::jsonb
  ),
  (
    '00000000-0000-4000-8000-000000000202',
    'progress-two@urdugo.test',
    '{"full_name":"Progress Two"}'::jsonb
  );

update public.learner_profiles
set
  age_confirmed_13_plus = true,
  onboarding_completed_at = timezone('utc', now())
where id in (
  '00000000-0000-4000-8000-000000000201',
  '00000000-0000-4000-8000-000000000202'
);

select set_config(
  'request.jwt.claim.sub',
  '00000000-0000-4000-8000-000000000201',
  true
);
select set_config('request.jwt.claim.role', 'authenticated', true);

select throws_ok(
  $$
    select public.start_lesson_attempt(
      '40000000-0000-4000-8000-000000000002'
    )
  $$,
  '42501',
  'Complete the previous lesson first.',
  'a learner cannot skip a locked lesson'
);

create temporary table progress_test_state (
  first_attempt_id uuid,
  failed_attempt_id uuid,
  restarted_attempt_id uuid
);

insert into progress_test_state (first_attempt_id)
values (
  public.start_lesson_attempt(
    '40000000-0000-4000-8000-000000000001'
  )
);

select is(
  (
    select lives_remaining
    from public.lesson_attempts
    where id = (select first_attempt_id from progress_test_state)
  ),
  3::smallint,
  'a lesson starts with three lives'
);

select is(
  (
    public.get_lesson_attempt_snapshot(
      (select first_attempt_id from progress_test_state)
    ) #>> '{currentQuestion,id}'
  )::uuid,
  '60000000-0000-4000-8000-000000000001'::uuid,
  'the attempt starts with the first published exercise'
);

select is(
  (
    pg_temp.submit_test_answer(
      (select first_attempt_id from progress_test_state),
      '60000000-0000-4000-8000-000000000001',
      (
        select id
        from public.answer_options
        where exercise_id = '60000000-0000-4000-8000-000000000001'
          and not is_correct
        order by sort_order
        limit 1
      ),
      800,
      false,
      true
    ) ->> 'livesRemaining'
  )::integer,
  2,
  'an incorrect answer removes exactly one life'
);

select is(
  (
    public.get_lesson_attempt_snapshot(
      (select first_attempt_id from progress_test_state)
    ) #>> '{currentQuestion,id}'
  )::uuid,
  '60000000-0000-4000-8000-000000000002'::uuid,
  'a missed question is reinserted later instead of repeating immediately'
);

select is(
  (
    select count(*)
    from public.answer_events
    where attempt_id = (select first_attempt_id from progress_test_state)
      and not is_correct
      and lives_lost = 1
      and roman_support_used
  ),
  1::bigint,
  'the answer event records correctness, life loss, and support use'
);

-- End the first run so a clean failure attempt can be tested.
update public.lesson_attempts
set
  status = 'abandoned',
  ended_at = timezone('utc', now()),
  elapsed_seconds = 0
where id = (select first_attempt_id from progress_test_state);

update progress_test_state
set failed_attempt_id = public.start_lesson_attempt(
  '40000000-0000-4000-8000-000000000001'
);

select pg_temp.submit_test_answer(
  (select failed_attempt_id from progress_test_state),
  '60000000-0000-4000-8000-000000000001',
  (
    select id from public.answer_options
    where exercise_id = '60000000-0000-4000-8000-000000000001'
      and not is_correct
    order by sort_order limit 1
  )
);

select pg_temp.submit_test_answer(
  (select failed_attempt_id from progress_test_state),
  '60000000-0000-4000-8000-000000000002',
  (
    select id from public.answer_options
    where exercise_id = '60000000-0000-4000-8000-000000000002'
      and not is_correct
    order by sort_order limit 1
  )
);

select is(
  (
    pg_temp.submit_test_answer(
      (select failed_attempt_id from progress_test_state),
      '60000000-0000-4000-8000-000000000001',
      (
        select id from public.answer_options
        where exercise_id = '60000000-0000-4000-8000-000000000001'
          and not is_correct
        order by sort_order limit 1
      )
    ) ->> 'status'
  ),
  'failed',
  'zero lives ends the attempt as failed'
);

select is(
  (
    select lives_remaining
    from public.lesson_attempts
    where id = (select failed_attempt_id from progress_test_state)
  ),
  0::smallint,
  'a failed attempt persists zero remaining lives'
);

update progress_test_state
set restarted_attempt_id = public.start_lesson_attempt(
  '40000000-0000-4000-8000-000000000001'
);

select isnt(
  (select restarted_attempt_id from progress_test_state),
  (select failed_attempt_id from progress_test_state),
  'restarting creates a clean new attempt'
);

select is(
  (
    select lives_remaining
    from public.lesson_attempts
    where id = (select restarted_attempt_id from progress_test_state)
  ),
  3::smallint,
  'the restarted attempt has three fresh lives'
);

-- Complete every published lesson in order by always submitting its protected
-- correct answer. The helper is temporary and exists only inside this rollback.
do $$
declare
  lesson_record record;
  attempt_id uuid;
  snapshot jsonb;
  current_exercise_id uuid;
  answer_id uuid;
begin
  update public.lesson_attempts
  set
    status = 'abandoned',
    ended_at = timezone('utc', now()),
    elapsed_seconds = 0
  where user_id = '00000000-0000-4000-8000-000000000201'
    and status = 'in_progress';

  for lesson_record in
    select lesson.id
    from public.lessons as lesson
    join public.units as unit on unit.id = lesson.unit_id
    join public.sections as section on section.id = unit.section_id
    where section.track_id = '10000000-0000-4000-8000-000000000001'
      and section.sort_order = 0
      and lesson.status = 'published'
    order by section.sort_order, unit.sort_order, lesson.sort_order
  loop
    attempt_id := public.start_lesson_attempt(lesson_record.id);

    loop
      snapshot := public.get_lesson_attempt_snapshot(attempt_id);
      exit when snapshot ->> 'status' <> 'in_progress';

      current_exercise_id := (snapshot #>> '{currentQuestion,id}')::uuid;
      select answer.id
      into answer_id
      from public.answer_options as answer
      where answer.exercise_id = current_exercise_id
        and answer.is_correct
      order by answer.sort_order
      limit 1;

      perform pg_temp.submit_test_answer(
        attempt_id,
        current_exercise_id,
        answer_id,
        500,
        false,
        false
      );
    end loop;
  end loop;
end;
$$;

select is(
  (
    select count(*)
    from public.lesson_progress
    where user_id = '00000000-0000-4000-8000-000000000201'
      and lesson_id in (
        select lesson.id
        from public.lessons as lesson
        join public.units as unit on unit.id = lesson.unit_id
        where unit.section_id = '20000000-0000-4000-8000-000000000001'
      )
  ),
  6::bigint,
  'the complete Section 1 path persists all six lesson completions'
);

select is(
  (
    select total_xp
    from public.learner_stats
    where user_id = '00000000-0000-4000-8000-000000000201'
  ),
  90,
  'XP is awarded by the server from curriculum rewards'
);

select is(
  (
    select completion_count
    from public.story_progress
    where user_id = '00000000-0000-4000-8000-000000000201'
  ),
  1,
  'completing the story records dedicated story progress'
);

select is(
  (
    select count(*)
    from public.assessment_attempts
    where user_id = '00000000-0000-4000-8000-000000000201'
      and passed
  ),
  2::bigint,
  'checkpoint and boss results are recorded as passed'
);

select lives_ok(
  $$
    select public.start_lesson_attempt(
      '40000000-0000-4000-8000-000000000007'
    )
  $$,
  'completing the required boss unlocks the next section'
);

select set_config(
  'request.jwt.claim.sub',
  '00000000-0000-4000-8000-000000000202',
  true
);

set local role authenticated;
reset role;

select throws_ok(
  $$
    select public.get_lesson_attempt_snapshot(
      (
        select first_attempt_id
        from progress_test_state
      )
    )
  $$,
  '42501',
  'That lesson attempt is unavailable.',
  'the snapshot RPC also rejects another learner'
);

set local role authenticated;

select is_empty(
  $$
    select id
    from public.lesson_attempts
    where user_id = '00000000-0000-4000-8000-000000000201'
  $$,
  'RLS isolates one learner attempt history from another learner'
);

reset role;

select is(
  (
    select count(*)
    from public.answer_options
    where exercise_id = '60000000-0000-4000-8000-000000000001'
      and is_correct
  ),
  1::bigint,
  'the seeded first question has one deterministic correct answer'
);

select * from finish();
rollback;
