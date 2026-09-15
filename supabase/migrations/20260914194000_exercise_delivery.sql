-- A typed answer is itself a key; serve option text through the attempt RPC,
-- never through a learner's direct table query.
drop policy if exists "Published answer options are readable" on public.answer_options;

alter function public.start_lesson_attempt(uuid) set schema private;
revoke all on function private.start_lesson_attempt(uuid) from public, anon, authenticated;
create function public.start_lesson_attempt(target_lesson_id uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare v_attempt_id uuid; challenge_id uuid; offset_value integer;
begin
  v_attempt_id := private.start_lesson_attempt(target_lesson_id);
  if exists(select 1 from public.lessons where id=target_lesson_id and lesson_kind='standard')
    and not exists(select 1 from public.answer_events where answer_events.attempt_id=v_attempt_id) then
    select e.id into challenge_id from public.exercises e
      where e.lesson_id=target_lesson_id and e.status='published'
      order by e.difficulty desc,e.sort_order desc limit 1;
    select count(*)::integer into offset_value from public.attempt_questions q where q.attempt_id=v_attempt_id;
    update public.attempt_questions q set queue_position=q.queue_position+offset_value
      where q.attempt_id=v_attempt_id;
    with ordered as (
      select q.id,row_number() over(order by (q.exercise_id=challenge_id),q.queue_position)::integer-1 as position
      from public.attempt_questions q where q.attempt_id=v_attempt_id
    ) update public.attempt_questions q set queue_position=o.position from ordered o where q.id=o.id;
  end if;
  return v_attempt_id;
end;
$$;
revoke all on function public.start_lesson_attempt(uuid) from public;
grant execute on function public.start_lesson_attempt(uuid) to authenticated;
