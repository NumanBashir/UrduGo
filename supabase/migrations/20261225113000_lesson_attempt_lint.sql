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
