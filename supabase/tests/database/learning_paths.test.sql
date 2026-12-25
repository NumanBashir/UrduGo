begin;
create extension if not exists pgtap with schema extensions;
select plan(14);
insert into auth.users(id,email,raw_user_meta_data)
values ('00000000-0000-4000-8000-000000000901','path@urdugo.test','{}');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000901',true);
update public.learner_profiles set age_confirmed_13_plus=true,onboarding_completed_at=now() where id=auth.uid();

create function pg_temp.path_state(n integer) returns text language sql as $$
 select path_state from public.learning_access()
 where lesson_id=('40000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid
$$;
create function pg_temp.play(n integer, correct boolean) returns void language plpgsql as $$
declare
  attempt uuid;
  q record;
  choice uuid;
begin
  attempt:=public.start_lesson_attempt(('40000000-0000-4000-8000-'||lpad(n::text,12,'0'))::uuid);
  for i in 1..10 loop
    select aq.id,aq.exercise_id into q from public.attempt_questions aq
    where aq.attempt_id=attempt and aq.status='pending' order by aq.queue_position limit 1;
    select id into strict choice from public.answer_options where exercise_id=q.exercise_id and is_correct=correct limit 1;
    perform public.submit_exercise_answer(attempt,q.id,jsonb_build_object('optionId',choice));
    if exists(select 1 from public.lesson_attempts where id=attempt and status<>'in_progress') then return; end if;
  end loop;
  raise exception 'Fixture attempt did not finish';
end;
$$;

select is(pg_temp.path_state(5),'challenge','Immediate checkpoint is available');
select throws_ok($$select public.start_lesson_attempt('40000000-0000-4000-8000-000000000006')$$,
 '42501','Complete the previous lesson first.','Boss cannot bypass checkpoint');
update public.assessments set max_lives=1 where slug='alphabet-checkpoint';
select pg_temp.play(5,false);
select is((select weak_areas from public.assessment_attempts where user_id=auth.uid()),
 array['reading']::public.skill_area[],'Only the missed skill is weak');
select is(pg_temp.path_state(1),'active','Failure does not advance the path');
select pg_temp.play(5,true);
select is((select count(*) from public.lesson_progress where user_id=auth.uid()),1::bigint,'No skipped completions');
select is(pg_temp.path_state(4),'skipped','Skipped story can be read but is not completed');
select is(pg_temp.path_state(6),'active','Boss is next');
select is(pg_temp.path_state(7),'locked','Next section still needs the boss');
select pg_temp.play(6,true);
select is(pg_temp.path_state(7),'active','Mixed boss opens next section');
select pg_temp.play(1,true);
select is(pg_temp.path_state(7),'active','Studying a skipped item preserves position');

-- Move the preview into a parallel fixture track for this transaction only.
insert into public.tracks(id,slug,title,status,published_at)
values ('10000000-0000-4000-8000-000000000901','parallel-fixture','Parallel','published',now());
update public.assessments set unlocks_section_id=null where slug='alphabet-boss';
update public.sections set track_id='10000000-0000-4000-8000-000000000901'
 where id='20000000-0000-4000-8000-000000000002';
-- Copy Alif as a non-final item in the other track. Pay remains the final challenge.
update public.exercises set sort_order=1 where slug='preview-pay';
insert into public.exercises(id,lesson_id,slug,exercise_type,prompt_urdu,prompt_english,
 difficulty,sort_order,config,status,published_at)
select '60000000-0000-4000-8000-000000000901','40000000-0000-4000-8000-000000000007',
 'parallel-alif',exercise_type,prompt_urdu,prompt_english,1,0,config,status,published_at
 from public.exercises where id='60000000-0000-4000-8000-000000000001';
insert into public.answer_options(exercise_id,urdu_text,roman_urdu,english_text,is_correct,feedback,sort_order)
select '60000000-0000-4000-8000-000000000901',urdu_text,roman_urdu,english_text,is_correct,feedback,sort_order
 from public.answer_options where exercise_id='60000000-0000-4000-8000-000000000001';
select public.start_lesson_attempt('40000000-0000-4000-8000-000000000007');
select is((select public.get_lesson_attempt_snapshot(id)#>>'{currentQuestion,romanSupportAllowed}'
 from public.lesson_attempts where user_id=auth.uid() and status='in_progress'
 and lesson_id='40000000-0000-4000-8000-000000000007'),'true','Two successes still allow support');
-- A third independent success with the same authored key reduces support.
select pg_temp.play(1,true);
select public.start_lesson_attempt('40000000-0000-4000-8000-000000000002');
select public.start_lesson_attempt('40000000-0000-4000-8000-000000000007');
select is((select count(*) from public.lesson_attempts where user_id=auth.uid() and status='in_progress'),
 2::bigint,'One resumable attempt per track');
select is((select count(*) from private.learner_tracks where user_id=auth.uid()),2::bigint,'Both enrollments are saved');
select is((select public.get_lesson_attempt_snapshot(id)#>>'{currentQuestion,romanSupportAllowed}'
 from public.lesson_attempts where user_id=auth.uid() and status='in_progress'
 and lesson_id='40000000-0000-4000-8000-000000000007'),'false','Shared item evidence reduces Roman support');
select * from finish();
rollback;
