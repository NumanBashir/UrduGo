create or replace function public.start_lesson_attempt(target_lesson_id uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  session_id uuid;
  path_id uuid;
  authored uuid[];
  reviews uuid[] := ARRAY[]::uuid[];
  chosen uuid;
  lane text;
  j integer := 1;
  pos integer := 0;
  queue_offset integer;
begin
  session_id := private.start_lesson_attempt(target_lesson_id);
  select s.track_id into path_id from public.lessons l join public.units u on u.id=l.unit_id
    join public.sections s on s.id=u.section_id
    where l.id=target_lesson_id and l.lesson_kind='standard';
  if not found then return session_id; end if;
  -- The private starter has checked access, locked the learner and copied
  -- published exercises. Pick once here so retries and resume keep the same IDs.
  -- Each named group occupies its first position. Ungrouped items always stay.
  with candidates as (
    select q.id, q.queue_position, e.difficulty,
      case when e.config->>'variantGroup' is null then q.id::text
           else 'group:' || (e.config->>'variantGroup') end as slot,
      case when e.config->>'variantGroup' is not null then (
        select max(ev.created_at) from public.answer_events ev
        join public.lesson_attempts a on a.id=ev.attempt_id
        where a.user_id=auth.uid() and a.lesson_id=target_lesson_id
          and a.practice_mode is null and ev.exercise_id=e.id
      ) end as last_answer
    from public.attempt_questions q join public.exercises e on e.id=q.exercise_id
    where q.attempt_id=session_id
  ), ranked as (
    select c.*, min(c.queue_position) over (partition by c.slot) as slot_position,
      row_number() over (partition by c.slot order by c.last_answer nulls first,c.queue_position) as preference
    from candidates c
  ), selected as (
    select r.*, row_number() over (order by r.difficulty desc,r.slot_position desc) as challenge_rank
    from ranked r where r.preference=1
  )
  select array_agg(s.id order by s.challenge_rank=1,s.slot_position)
    into authored from selected s;
  delete from public.attempt_questions q
    where q.attempt_id=session_id and q.id<>all(authored);

  foreach lane in array array['weak','recent','older'] loop
    exit when cardinality(reviews)>=least(3,cardinality(authored)-1,10-cardinality(authored));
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

  -- There can be gaps after removing unused variants. Move above both
  -- the old and new ranges before renumbering under the unique constraint.
  select greatest(max(q.queue_position)+1,cardinality(authored)+cardinality(reviews))
    into queue_offset from public.attempt_questions q where q.attempt_id=session_id;
  update public.attempt_questions set queue_position=queue_position+queue_offset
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
