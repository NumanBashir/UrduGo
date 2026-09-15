-- Non-choice answers use a server-graded boolean, not synthetic choice rows.
alter table public.answer_events alter column answer_option_id drop not null;

create or replace function private.record_exercise_answer(
  target_attempt_id uuid,
  target_exercise_id uuid,
  target_answer_option_id uuid,
  response_time_ms integer default null,
  used_hint boolean default false,
  used_roman_support boolean default false,
  graded_correct boolean default null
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

  if graded_correct is not null then
    selected_is_correct := graded_correct;
  else
  select answer.is_correct, answer.feedback
  into selected_is_correct, selected_feedback
  from public.answer_options as answer
  where answer.id = target_answer_option_id
    and answer.exercise_id = target_exercise_id;

  end if;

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


revoke all on function private.record_exercise_answer(uuid,uuid,uuid,integer,boolean,boolean,boolean) from public,anon,authenticated;

create or replace function public.submit_exercise_answer(
  target_attempt_id uuid, target_question_id uuid, submitted jsonb,
  response_time_ms integer default 0, used_hint boolean default false,
  used_roman_support boolean default false
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  q public.attempt_questions%rowtype;
  e public.exercises%rowtype;
  selected_id uuid;
  correct boolean;
  result jsonb;
begin
  perform 1 from public.lesson_attempts a
  where a.id=target_attempt_id and a.user_id=auth.uid() and a.status='in_progress' for update;
  if not found then raise exception 'Attempt unavailable' using errcode='42501'; end if;
  select * into q from public.attempt_questions
  where attempt_id=target_attempt_id and status='pending' order by queue_position limit 1;
  if q.id is distinct from target_question_id then
    raise exception 'This question was already answered. Refresh to continue.' using errcode='22023';
  end if;
  select * into e from public.exercises where id=q.exercise_id;
  if e.exercise_type in ('type_short_answer','arrange_sentence') then
    if jsonb_typeof(submitted->'text') is distinct from 'string' or length(submitted->>'text') > 1000 or private.normalize_answer(submitted->>'text') = '' then
      raise exception 'Enter a valid answer' using errcode='22023';
    end if;
    correct := exists(select 1 from public.answer_options a where a.exercise_id=e.id and a.is_correct
      and (
        (e.config->>'inputMode' is distinct from 'roman_urdu' and private.normalize_answer(submitted->>'text')=private.normalize_answer(a.urdu_text))
        or (e.exercise_type='type_short_answer' and e.config->>'inputMode' in ('roman_urdu','either') and private.normalize_answer(submitted->>'text')=private.normalize_answer(a.roman_urdu))))
      or exists(select 1 from public.exercise_accepted_answers a where a.exercise_id=e.id
        and private.normalize_answer(a.answer)=private.normalize_answer(submitted->>'text'));
  elsif e.exercise_type in ('match_urdu_english','match_urdu_roman')
    and exists(select 1 from public.exercise_pairs p where p.exercise_id=e.id) then
    if jsonb_typeof(submitted->'pairs') is distinct from 'object' then
      raise exception 'Choose matching pairs' using errcode='22023';
    end if;
    correct := true
      and (select count(*) from jsonb_object_keys(submitted->'pairs'))=(select count(*) from public.exercise_pairs p where p.exercise_id=e.id)
      and not exists(select 1 from public.exercise_pairs p where p.exercise_id=e.id
        and (submitted->'pairs'->>p.id::text) is distinct from p.right_key::text);
  else
    selected_id := (submitted->>'optionId')::uuid;
    if not exists(select 1 from public.answer_options a where a.id=selected_id and a.exercise_id=e.id) then
      raise exception 'Choose an available answer' using errcode='22023';
    end if;
  end if;
  result := private.record_exercise_answer(target_attempt_id,e.id,selected_id,response_time_ms,used_hint,used_roman_support,correct);
  update public.answer_events set submitted_answer=submitted where attempt_question_id=q.id;
  return result;
end;
$$;
revoke all on function public.submit_exercise_answer(uuid,uuid,jsonb,integer,boolean,boolean) from public;
grant execute on function public.submit_exercise_answer(uuid,uuid,jsonb,integer,boolean,boolean) to authenticated;

create or replace function public.get_lesson_attempt_snapshot(target_attempt_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare s jsonb; q public.attempt_questions%rowtype; e public.exercises%rowtype; mastered boolean; final_question boolean;
begin
  s := public.phase7_attempt_snapshot(target_attempt_id);
  select * into q from public.attempt_questions where attempt_id=target_attempt_id and status='pending' order by queue_position limit 1;
  s := jsonb_set(s,'{lastFeedback}',coalesce((
    select jsonb_build_object(
      'questionId',ev.attempt_question_id,'correct',ev.is_correct,
      'selectedAnswer',coalesce(ev.submitted_answer->>'text',a.urdu_text,a.english_text,a.roman_urdu),
      'correctAnswer',coalesce(
        (select string_agg(p.left_text || ' — ' || p.right_text, '; ' order by p.sort_order) from public.exercise_pairs p where p.exercise_id=ev.exercise_id),
        (select coalesce(k.urdu_text,k.roman_urdu,k.english_text) from public.answer_options k where k.exercise_id=ev.exercise_id and k.is_correct order by k.sort_order limit 1)),
      'feedback',coalesce(a.feedback,case when ev.is_correct then 'Nice work — that is correct.' else 'Not quite. Review the answer and try it again later.' end))
    from public.answer_events ev left join public.answer_options a on a.id=ev.answer_option_id
    where ev.attempt_id=target_attempt_id order by ev.created_at desc,ev.id desc limit 1
  ),'null'::jsonb));
  if q.id is null then return s; end if;
  select * into e from public.exercises where id=q.exercise_id;
  mastered := (select count(*) >= 3 from public.answer_events ev join public.lesson_attempts a on a.id=ev.attempt_id
    where a.user_id=auth.uid() and ev.exercise_id=e.id and ev.is_correct and not ev.hint_used and not ev.roman_support_used);
  final_question := s#>>'{lesson,kind}'='standard' and q.occurrence=1 and
    q.queue_position=(select max(queue_position) from public.attempt_questions where attempt_id=target_attempt_id and occurrence=1);
  s := jsonb_set(s,'{currentQuestion}',(s->'currentQuestion') || jsonb_build_object(
    'questionId',q.id,'config',e.config - 'acceptedAnswers' - 'correctOrder' - 'answer',
    'hint',e.config->>'hint','isChallenge',final_question,
    'romanSupportAllowed',not mastered and not final_question and (s#>>'{lesson,romanSupportAllowed}')::boolean,
    'normalAudio', (select jsonb_build_object('path',m.storage_path,'bucket',m.storage_bucket,'transcript',m.transcript) from public.media_assets m where m.id=e.normal_audio_asset_id and m.status='published'),
    'slowAudio', (select jsonb_build_object('path',m.storage_path,'bucket',m.storage_bucket,'transcript',m.transcript) from public.media_assets m where m.id=e.slow_audio_asset_id and m.status='published'),
    'options',(select jsonb_agg(jsonb_build_object('id',a.id,'urduText',a.urdu_text,'romanUrdu',a.roman_urdu,'englishText',a.english_text,
      'image',(select jsonb_build_object('path',m.storage_path,'bucket',m.storage_bucket,'alt',m.alt_text) from public.media_assets m where m.id=a.image_asset_id and m.status='published')) order by a.sort_order)
      from public.answer_options a where a.exercise_id=e.id and e.exercise_type not in ('type_short_answer','arrange_sentence')),
    'leftItems',(select jsonb_agg(jsonb_build_object('id',p.id,'text',p.left_text) order by p.sort_order) from public.exercise_pairs p where p.exercise_id=e.id),
    'rightItems',(select jsonb_agg(jsonb_build_object('id',p.id,'text',p.right_text) order by md5(p.id::text)) from public.exercise_pairs p where p.exercise_id=e.id)
  ));
  -- Pair keys must not be recoverable by comparing left/right identifiers.
  s := jsonb_set(s,'{currentQuestion,rightItems}',coalesce((select jsonb_agg(jsonb_build_object('id',p.right_key,'text',p.right_text) order by p.right_key) from public.exercise_pairs p where p.exercise_id=e.id),'[]'::jsonb));
  return s;
end;
$$;
revoke all on function public.get_lesson_attempt_snapshot(uuid) from public;
grant execute on function public.get_lesson_attempt_snapshot(uuid) to authenticated;
