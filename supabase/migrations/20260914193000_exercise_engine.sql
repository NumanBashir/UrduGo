-- Keep the proven Phase 7 state machine private. All public submissions now
-- carry an attempt-question ID, preventing retries from grading another turn.
alter function public.submit_lesson_answer(uuid, uuid, uuid, integer, boolean, boolean) set schema private;
revoke all on function private.submit_lesson_answer(uuid, uuid, uuid, integer, boolean, boolean) from public, anon, authenticated;
alter function public.get_lesson_attempt_snapshot(uuid) rename to phase7_attempt_snapshot;
revoke all on function public.phase7_attempt_snapshot(uuid) from public, anon, authenticated;

alter table public.answer_events add column submitted_answer jsonb;

create table public.exercise_pairs (
  id uuid primary key default gen_random_uuid(),
  right_key uuid not null unique default gen_random_uuid(),
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  left_text text not null check (length(left_text) between 1 and 500),
  right_text text not null check (length(right_text) between 1 and 500),
  sort_order integer not null check (sort_order >= 0),
  unique(exercise_id, sort_order)
);
alter table public.exercise_pairs enable row level security;
revoke all on public.exercise_pairs from anon, authenticated;

create table public.exercise_accepted_answers (
  exercise_id uuid not null references public.exercises(id) on delete cascade,
  answer text not null check (length(answer) between 1 and 1000),
  primary key(exercise_id, answer)
);
alter table public.exercise_accepted_answers enable row level security;
revoke all on public.exercise_accepted_answers from anon, authenticated;

create table public.content_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_question_id uuid not null references public.attempt_questions(id),
  reason text not null check (reason in ('answer', 'translation', 'audio', 'other')),
  details text not null check (length(details) between 1 and 1000),
  created_at timestamptz not null default now(),
  unique(user_id, attempt_question_id)
);
alter table public.content_reports enable row level security;
grant select, insert on public.content_reports to authenticated;
create policy "Read own reports" on public.content_reports for select to authenticated
using(user_id = (select auth.uid()) or (select private.is_admin()));
create policy "Report an encountered question" on public.content_reports for insert to authenticated
with check(user_id = (select auth.uid()) and exists (
  select 1 from public.attempt_questions q join public.lesson_attempts a on a.id=q.attempt_id
  where q.id=attempt_question_id and a.user_id=(select auth.uid())
));

create function private.normalize_answer(value text) returns text
language sql immutable set search_path='' as $$
  select lower(trim(regexp_replace(
    regexp_replace(translate(normalize(coalesce(value,''), NFKC), 'يك', 'یک'),
    '[ـ،۔!?؟.,;:؛"“”‘’]', '', 'g'), '[[:space:]‌‍]+', ' ', 'g')));
$$;
revoke all on function private.normalize_answer(text) from public;

create function public.submit_exercise_answer(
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
      and private.normalize_answer(submitted->>'text') in (
        private.normalize_answer(a.urdu_text), private.normalize_answer(a.roman_urdu), private.normalize_answer(a.english_text)))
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
  if selected_id is null then
    select id into selected_id from public.answer_options a where a.exercise_id=e.id
      and a.is_correct=coalesce(correct,false) order by a.sort_order limit 1;
    if selected_id is null then raise exception 'This exercise needs an answer key and an incorrect outcome'; end if;
  end if;
  result := private.submit_lesson_answer(target_attempt_id,e.id,selected_id,response_time_ms,used_hint,used_roman_support);
  update public.answer_events set submitted_answer=submitted where attempt_question_id=q.id;
  return result;
end;
$$;
revoke all on function public.submit_exercise_answer(uuid,uuid,jsonb,integer,boolean,boolean) from public;
grant execute on function public.submit_exercise_answer(uuid,uuid,jsonb,integer,boolean,boolean) to authenticated;

create function public.get_lesson_attempt_snapshot(target_attempt_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare s jsonb; q public.attempt_questions%rowtype; e public.exercises%rowtype; mastered boolean; final_question boolean;
begin
  s := public.phase7_attempt_snapshot(target_attempt_id);
  select * into q from public.attempt_questions where attempt_id=target_attempt_id and status='pending' order by queue_position limit 1;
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
