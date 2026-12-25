-- Practice reuses the graded queue. The lesson FK is a routing anchor only.
alter table public.lesson_attempts add column practice_mode text
  check (practice_mode in ('mistakes','weak','general'));
drop index public.lesson_attempts_one_active_per_lesson;
create unique index lesson_attempts_one_active_per_lesson on public.lesson_attempts(user_id,lesson_id)
  where status='in_progress' and practice_mode is null;
create unique index one_active_practice on public.lesson_attempts(user_id)
  where status='in_progress' and practice_mode is not null;
create index practice_rewards on public.lesson_attempts(user_id,practice_mode,ended_at)
  where practice_mode is not null and xp_earned>0;

-- Derive mastery from real answers, including history before this migration.
create function private.item_key(e public.exercises) returns text
language sql stable set search_path='' as $$
 select coalesce(nullif(trim(e.config->>'masteryKey'),''),e.id::text)
$$;

create function private.answer_credit(ok boolean, hint boolean, roman boolean, ms integer)
returns integer language sql immutable set search_path='' as $$
 select case when not ok then 0 else
  100 - 25*hint::int - 15*roman::int -
  case when ms>30000 then 15 when ms>15000 then 8 else 0 end end
$$;

create function private.review_score(credits integer[], days_old integer)
returns table(mastery integer,priority integer) language sql immutable set search_path='' as $$
 with evidence as (
   select round((50+sum(points*(6-n)))/(1+sum(6-n))::numeric)::int as base,
     count(*) filter(where points=0)::int as misses
   from unnest(credits) with ordinality as x(points,n) where n<=5
 ), scored as (
   select greatest(0,base-least(30,greatest(0,days_old-1)*2)) as score, misses from evidence
 )
 select score,100-score+misses*10+least(30,days_old) from scored
$$;

create function private.review_pool(as_of timestamptz)
returns table(exercise_id uuid,item_key text,category text,mastery integer,priority integer,
  last_seen timestamptz,last_miss timestamptz,lesson_id uuid,track_id uuid)
language sql stable security definer set search_path='' as $$
 with answers as (
   select private.item_key(e) as k, ev.created_at,ev.is_correct,
     private.answer_credit(ev.is_correct,ev.hint_used,ev.roman_support_used,ev.response_time_ms) as credit,
     row_number() over(partition by private.item_key(e) order by ev.created_at desc,ev.id desc) as n
   from public.answer_events ev join public.lesson_attempts a on a.id=ev.attempt_id
   join public.exercises e on e.id=ev.exercise_id
   where a.user_id=auth.uid() and ev.created_at<=as_of
 ), history as (
   select k,array_agg(credit order by n) as credits,max(created_at) as seen,
     max(created_at) filter(where not is_correct) as missed
   from answers where n<=5 group by k
 )
 select e.id,h.k,case when e.exercise_type='identify_letter_sound' then 'letters'
   when e.exercise_type='match_urdu_roman' then 'vocabulary'
   else private.exercise_skill(e)::text end,sc.mastery,sc.priority,h.seen,h.missed,l.id,t.id
 from history h cross join lateral private.review_score(h.credits,
    floor(extract(epoch from as_of-h.seen)/86400)::int) sc
 join public.exercises e on private.item_key(e)=h.k
 join public.lessons l on l.id=e.lesson_id
 join public.lesson_progress p on p.lesson_id=l.id and p.user_id=auth.uid()
 join public.units u on u.id=l.unit_id join public.sections s on s.id=u.section_id
 join public.tracks t on t.id=s.track_id
 where l.lesson_kind='standard' and l.status='published' and e.status='published'
 and u.status='published' and s.status='published' and t.status='published'
$$;

create function private.practice_items(mode text,as_of timestamptz)
returns table(exercise_id uuid,lesson_id uuid,review_rank bigint)
language sql stable set search_path='' as $$
 with pool as (
   select distinct on (p.item_key) p.* from private.review_pool(as_of) p
   where mode='general'
      or (mode='weak' and p.category in ('letters','vocabulary') and p.mastery<75)
      or (mode='mistakes' and p.last_miss>=as_of-interval '14 days')
   order by p.item_key,p.exercise_id
 )
 select p.exercise_id,p.lesson_id,row_number() over(order by
   case when mode='mistakes' then p.last_miss end desc,
   p.priority desc,p.last_seen,p.item_key)
 from pool p order by 3 limit 10
$$;

-- Server time limits credit even if a browser sends an inflated response time.
create function public.study_seconds_today() returns integer
language sql stable security definer set search_path='' as $$
 with ticks as (
   select ev.created_at,ev.response_time_ms,
     lag(ev.created_at,1,a.started_at) over(partition by a.id order by ev.created_at,ev.id) as previous
   from public.answer_events ev join public.lesson_attempts a on a.id=ev.attempt_id
   where a.user_id=auth.uid() and ev.created_at>=date_trunc('day',now(),'UTC')
 )
 select coalesce(floor(sum(greatest(0,least(60,coalesce(response_time_ms,0)/1000.0,
   extract(epoch from created_at-greatest(previous,date_trunc('day',now(),'UTC'))))))),0)::int from ticks
$$;

create function public.practice_summary() returns jsonb
language sql stable security definer set search_path='' as $$
 with items as (
   select distinct on (p.item_key) p.* from private.review_pool(now()) p order by p.item_key,p.exercise_id
 ), categories as (
   select category,count(*) as items,round(avg(mastery))::int as score from items group by category
 )
 select jsonb_build_object(
   'general',count(*),
   'weak',count(*) filter(where category in ('letters','vocabulary') and mastery<75),
   'mistakes',count(*) filter(where last_miss>=now()-interval '14 days'),
   'skills',coalesce((select jsonb_agg(c order by c.category) from categories c),'[]'::jsonb),
   'active',(select jsonb_build_object('id',id,'lessonId',lesson_id,'mode',practice_mode)
     from public.lesson_attempts where user_id=auth.uid() and practice_mode is not null and status='in_progress'),
   'rewarded',coalesce((select jsonb_agg(distinct practice_mode) from public.lesson_attempts
     where user_id=auth.uid() and practice_mode is not null and xp_earned>0 and ended_at>=date_trunc('day',now(),'UTC')),'[]'::jsonb)
 ) from items
$$;

create function public.start_practice(mode text) returns uuid
language plpgsql security definer set search_path='' as $$
declare learner uuid:=auth.uid(); session_id uuid; anchor uuid; questions uuid[];
begin
 if mode is null or mode not in ('general','weak','mistakes') then
   raise exception 'Unknown practice mode' using errcode='22023';
 end if;
 perform 1 from public.learner_profiles where id=learner and onboarding_completed_at is not null for update;
 if not found then raise exception 'Complete onboarding first' using errcode='42501'; end if;
 select id into session_id from public.lesson_attempts where user_id=learner and status='in_progress' and practice_mode=mode;
 if found then return session_id; end if;
 select (array_agg(i.lesson_id order by i.review_rank))[1],array_agg(i.exercise_id order by i.review_rank)
 into anchor,questions from private.practice_items(mode,now()) i;
 if anchor is null then raise exception 'No eligible material' using errcode='22023'; end if;
 update public.lesson_attempts set status='abandoned',ended_at=now(),
   elapsed_seconds=greatest(0,extract(epoch from now()-started_at)::int)
 where user_id=learner and practice_mode is not null and status='in_progress';
 insert into public.lesson_attempts(user_id,lesson_id,practice_mode) values(learner,anchor,mode) returning id into session_id;
 insert into public.attempt_questions(attempt_id,exercise_id,queue_position)
 select session_id,id,n-1 from unnest(questions) with ordinality as q(id,n);
 return session_id;
end;
$$;

revoke all on function private.item_key(public.exercises),private.answer_credit(boolean,boolean,boolean,integer),
 private.review_score(integer[],integer),private.review_pool(timestamptz),private.practice_items(text,timestamptz)
 from public,anon,authenticated;
revoke all on function public.study_seconds_today(),public.practice_summary(),public.start_practice(text) from public,anon;
grant execute on function public.study_seconds_today(),public.practice_summary(),public.start_practice(text) to authenticated;

-- Keep active practice separate when starting a path lesson.
create or replace function private.start_lesson_attempt(target_lesson_id uuid)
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

  -- Serialize starts for a learner before replacing their attempt on this track.
  perform 1 from public.learner_profiles where id=viewer_id for update;
  select t.id, access.lives into target_track_id, maximum_lives
  from public.learning_access() access join public.tracks t on t.slug=access.track_slug
  where access.lesson_id=target_lesson_id and access.path_state<>'locked';
  if target_track_id is null then
    raise exception 'Complete the previous lesson first.' using errcode='insufficient_privilege';
  end if;

  insert into private.learner_tracks(user_id,track_id) values(viewer_id,target_track_id)
    on conflict(user_id,track_id) do update set last_started_at=now();

  if exists (
    select 1 from public.assessments a join public.assessment_coverage c on c.assessment_id=a.id
    where a.lesson_id=target_lesson_id and a.status='published' and a.assessment_kind='boss'
    and c.minimum_questions > (
      select count(*) from public.assessment_exercises x join public.exercises e on e.id=x.exercise_id
      where x.assessment_id=a.id and e.status='published' and e.lesson_id=target_lesson_id
        and private.exercise_skill(e)=c.skill_area
    )
  ) then raise exception 'Boss does not cover the required skills.'; end if;

  update public.lesson_attempts
  set
    status = 'abandoned',
    ended_at = timezone('utc', now()),
    elapsed_seconds = greatest(
      0,
      extract(epoch from timezone('utc', now()) - started_at)::integer
    )
  where user_id = viewer_id
    and practice_mode is null and status = 'in_progress' and lesson_id in (
      select l.id from public.lessons l join public.units u on u.id=l.unit_id
      join public.sections s on s.id=u.section_id where s.track_id=target_track_id
    );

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
    row_number() over (order by coalesce(item.sort_order,exercise.sort_order), exercise.id)::integer - 1
  from public.exercises as exercise
  left join public.assessments a on a.lesson_id=exercise.lesson_id and a.status='published'
  left join public.assessment_exercises item on item.assessment_id=a.id and item.exercise_id=exercise.id
  where (a.id is null or item.exercise_id is not null) and exercise.lesson_id = target_lesson_id
    and exercise.status = 'published'
  order by coalesce(item.sort_order,exercise.sort_order), exercise.id;

  get diagnostics exercise_count = row_count;

  if exercise_count = 0 then
    raise exception 'That lesson has no published questions.'
      using errcode = 'invalid_parameter_value';
  end if;

  return new_attempt_id;
end;
$$;


-- Keep the same answer validation and retry loop. Separate the two reward paths.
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
  practice text;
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
    attempt.practice_mode,
    attempt.user_id,
    attempt.lesson_id,
    attempt.status,
    attempt.started_at,
    attempt.lives_remaining,
    attempt.correct_answers,
    attempt.total_answers
  into
    practice,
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
  where practice is null and assessment.lesson_id = attempt_lesson_id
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

    -- One server-calculated reward per practice mode per UTC day.
    if practice is not null and result_status='completed' then
      if not exists (
        select 1 from public.lesson_attempts prior where prior.user_id=viewer_id
        and prior.practice_mode=practice and prior.xp_earned>0
        and prior.ended_at>=date_trunc('day',now(),'UTC')
      ) then
        earned_xp := least(5,lesson_reward/2,(select count(*)::int from public.attempt_questions
          where attempt_id=target_attempt_id and occurrence=1));
      end if;
    elsif result_status = 'completed' and first_completion then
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

    end if;

    if practice is null and result_status = 'completed' then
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


create or replace function public.get_lesson_attempt_snapshot(target_attempt_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare practice text; s jsonb; q public.attempt_questions%rowtype; e public.exercises%rowtype; mastered boolean; final_question boolean;
begin
  s := public.phase7_attempt_snapshot(target_attempt_id);
  select practice_mode into practice from public.lesson_attempts where id=target_attempt_id;
  s := s || jsonb_build_object('practiceMode',practice);
  s := jsonb_set(s,'{progress,originalQuestionCount}',to_jsonb((select count(*) from public.attempt_questions
    where attempt_id=target_attempt_id and occurrence=1)));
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
    join public.exercises prior on prior.id=ev.exercise_id
    where a.user_id=auth.uid() and (ev.exercise_id=e.id or
      (nullif(trim(e.config->>'masteryKey'),'') is not null and prior.config->>'masteryKey'=e.config->>'masteryKey')) and ev.is_correct and not ev.hint_used and not ev.roman_support_used);
  final_question := practice is null and s#>>'{lesson,kind}'='standard' and q.occurrence=1 and
    q.queue_position=(select max(queue_position) from public.attempt_questions where attempt_id=target_attempt_id and occurrence=1);
  s := jsonb_set(s,'{currentQuestion}',(s->'currentQuestion') || jsonb_build_object(
    'questionId',q.id,'config',e.config - 'masteryKey' - 'acceptedAnswers' - 'correctOrder' - 'answer',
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

-- Interleave up to three distinct completed items. Keep the final authored challenge last.
create or replace function public.start_lesson_attempt(target_lesson_id uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  session_id uuid;
  path_id uuid;
  authored uuid[];
  reviews uuid[] := '{}';
  chosen uuid;
  lane text;
  i integer;
  j integer := 1;
  pos integer := 0;
begin
  session_id := private.start_lesson_attempt(target_lesson_id);
  select s.track_id into path_id from public.lessons l join public.units u on u.id=l.unit_id
    join public.sections s on s.id=u.section_id
    where l.id=target_lesson_id and l.lesson_kind='standard';
  if not found then return session_id; end if;
  select array_agg(q.id order by e.id=(
    select x.id from public.exercises x where x.lesson_id=target_lesson_id and x.status='published'
    order by x.difficulty desc,x.sort_order desc limit 1
  ),q.queue_position) into authored
  from public.attempt_questions q join public.exercises e on e.id=q.exercise_id where q.attempt_id=session_id;

  foreach lane in array array['weak','recent','older'] loop
    exit when cardinality(reviews)>=least(3,cardinality(authored)-1);
    select p.exercise_id into chosen from private.review_pool(now()) p
    where p.track_id=path_id and p.lesson_id<>target_lesson_id
      and not exists(select 1 from public.exercises other
        where (other.lesson_id=target_lesson_id or other.id=any(reviews))
          and private.item_key(other)=p.item_key)
      and case lane when 'weak' then p.mastery<75
        when 'recent' then p.last_seen>=now()-interval '7 days'
        else p.last_seen<now()-interval '7 days' end
    order by case when lane='recent' then p.last_seen end desc,
      case when lane='older' then p.last_seen end,p.priority desc,p.exercise_id limit 1;
    if found then reviews:=array_append(reviews,chosen); end if;
  end loop;

  update public.attempt_questions set queue_position=queue_position+cardinality(authored)+cardinality(reviews)
    where attempt_id=session_id;
  for i in 1..cardinality(authored) loop
    update public.attempt_questions set queue_position=pos where id=authored[i];
    pos:=pos+1;
    if j<=cardinality(reviews) and i=cardinality(authored)*j/(cardinality(reviews)+1) then
      insert into public.attempt_questions(attempt_id,exercise_id,queue_position)
      values(session_id,reviews[j],pos);
      pos:=pos+1;
      j:=j+1;
    end if;
  end loop;
  return session_id;
end;
$$;
