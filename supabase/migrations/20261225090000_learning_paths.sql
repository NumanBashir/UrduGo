-- Enrollment is implicit on first start. Switching paths preserves the other attempt.
create table private.learner_tracks (
  user_id uuid references auth.users on delete cascade,
  track_id uuid references public.tracks on delete cascade,
  last_started_at timestamptz not null default now(),
  primary key(user_id,track_id)
);
revoke all on private.learner_tracks from public, anon, authenticated;
insert into private.learner_tracks
select a.user_id, s.track_id, max(a.started_at)
from public.lesson_attempts a join public.lessons l on l.id=a.lesson_id
join public.units u on u.id=l.unit_id join public.sections s on s.id=u.section_id
group by a.user_id,s.track_id;

drop index public.lesson_attempts_one_active_per_learner;
create unique index lesson_attempts_one_active_per_lesson
on public.lesson_attempts(user_id,lesson_id) where status='in_progress';

-- One source of truth for both the path UI and the start RPC.
create function public.learning_access()
returns table(track_slug text,track_title text,last_started timestamptz,
  lesson_id uuid,path_state text,pass_mark smallint,lives smallint)
language sql stable security definer set search_path='' as $$
with path as (
  select t.slug,t.title,t.sort_order as track_order,lt.last_started_at,
    s.id as section_id,l.id,l.lesson_kind as kind,p.lesson_id is not null as done,
    a.passing_percentage,coalesce(a.max_lives,3)::smallint as life_count,
    row_number() over(partition by t.id order by s.sort_order,u.sort_order,l.sort_order,l.id) as pos
  from public.tracks t join public.sections s on s.track_id=t.id
  join public.units u on u.section_id=s.id join public.lessons l on l.unit_id=u.id
  left join private.learner_tracks lt on lt.track_id=t.id and lt.user_id=auth.uid()
  left join public.lesson_progress p on p.lesson_id=l.id and p.user_id=auth.uid()
  left join public.assessments a on a.lesson_id=l.id and a.section_id=s.id and a.status='published'
  where auth.uid() is not null and t.status='published' and s.status='published'
    and u.status='published' and l.status='published'
), marked as (
  select *,max(pos) filter(where kind='checkpoint' and done) over(partition by section_id) as passed
  from path
), available as (
  select *,coalesce(pos<passed and kind in ('standard','story') and not done,false) as skipped
  from marked
), ranked as (
  select *,min(pos) filter(where not done and not skipped) over(partition by slug) as upcoming
  from available
)
select r.slug,r.title,r.last_started_at,r.id,
  case when r.done then 'completed'
    when r.slug<>'urdu-foundations' and not coalesce((
      select bool_and(f.done or f.skipped) from ranked f where f.slug='urdu-foundations'
    ),false) then 'locked'
    when r.kind in ('checkpoint','boss') and r.passing_percentage is null then 'locked'
    when r.skipped then 'skipped'
    when r.pos=r.upcoming then 'active'
    when r.kind='checkpoint' and exists(
      select 1 from ranked n where n.section_id=r.section_id and n.pos=r.upcoming and n.kind<>'boss'
    ) and not exists(
      select 1 from ranked b where b.section_id=r.section_id and b.kind='boss' and not b.done and b.pos<r.pos
    ) then 'challenge'
    else 'locked' end,
  r.passing_percentage,r.life_count
from ranked r order by r.track_order,r.slug,r.pos;
$$;
revoke all on function public.learning_access() from public,anon;
grant execute on function public.learning_access() to authenticated;

-- Author identical items with the same stable key. Never infer identity from display text.
update public.exercises set config=config || jsonb_build_object('masteryKey',case
  when slug in ('find-alif','checkpoint-alif') then 'letter:alif'
  else 'meaning:paani' end)
where id in ('60000000-0000-4000-8000-000000000001','60000000-0000-4000-8000-000000000004',
 '60000000-0000-4000-8000-000000000008','60000000-0000-4000-8000-000000000009');

create function private.exercise_skill(e public.exercises) returns public.skill_area
language sql stable set search_path='' as $$
select coalesce(nullif(e.config->>'skillArea','')::public.skill_area,
  case e.exercise_type
    when 'passage_comprehension' then 'comprehension'
    when 'listen_choose' then 'listening'
    when 'hear_word_select_meaning' then 'listening'
    when 'arrange_sentence' then 'grammar'
    when 'select_missing_word' then 'grammar'
    when 'choose_image' then 'vocabulary'
    when 'match_urdu_english' then 'vocabulary'
    when 'match_urdu_roman' then 'vocabulary'
    else 'reading' end::public.skill_area);
$$;
revoke all on function private.exercise_skill(public.exercises) from public,anon,authenticated;

-- Weak areas are based on missed items, not the full assessment syllabus.
create function private.assessment_mistakes() returns trigger
language plpgsql set search_path='' as $$
begin
  if not new.passed then
    new.weak_areas := array(
      select private.exercise_skill(e) from public.answer_events ev
      join public.exercises e on e.id=ev.exercise_id
      where ev.attempt_id=new.lesson_attempt_id and not ev.is_correct
      group by 1 order by count(*) desc,1
    );
  end if;
  return new;
end;
$$;
revoke all on function private.assessment_mistakes() from public,anon,authenticated;
create trigger assessment_mistakes before insert on public.assessment_attempts
for each row execute function private.assessment_mistakes();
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
    and status = 'in_progress' and lesson_id in (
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
    join public.exercises prior on prior.id=ev.exercise_id
    where a.user_id=auth.uid() and (ev.exercise_id=e.id or
      (nullif(trim(e.config->>'masteryKey'),'') is not null and prior.config->>'masteryKey'=e.config->>'masteryKey')) and ev.is_correct and not ev.hint_used and not ev.roman_support_used);
  final_question := s#>>'{lesson,kind}'='standard' and q.occurrence=1 and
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
