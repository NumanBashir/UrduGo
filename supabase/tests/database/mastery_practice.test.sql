begin;
create extension if not exists pgtap with schema extensions;
select plan(25);

select is(private.answer_credit(true,false,false,2000),100,'Independent correct answer');
select is(private.answer_credit(false,false,false,1),0,'Miss gives no evidence of mastery');
select is(private.answer_credit(true,true,false,15000),75,'Hint costs 25');
select is(private.answer_credit(true,false,true,15000),85,'Roman costs 15');
select is(private.answer_credit(true,false,false,30001),85,'Slow answer');
select is((select mastery from private.review_score(array[100],0)),92,'First success has a neutral prior');
select is((select mastery from private.review_score(array[100],4)),86,'Three decay days');
select ok((select mastery from private.review_score(array[100,0],0))>
          (select mastery from private.review_score(array[0,100],0)),'Latest evidence weighs more');
select ok((select priority from private.review_score(array[0,0],0))>
          (select priority from private.review_score(array[0],0)),'Repeated misses increase priority');

insert into auth.users(id,email,raw_user_meta_data)
values ('00000000-0000-4000-8000-000000001011','practice@urdugo.test','{}'),
       ('00000000-0000-4000-8000-000000001012','other@urdugo.test','{}');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001011',true);
update public.learner_profiles set age_confirmed_13_plus=true,onboarding_completed_at=now() where id=auth.uid();
select throws_ok($$ select public.start_practice('general') $$,'22023','No eligible material','No unearned access');
select throws_ok($$ select public.start_practice('boss') $$,'22023','Unknown practice mode','Reject invalid modes');

create function pg_temp.answer(aid uuid,ok boolean) returns void language plpgsql as $$
declare q record;
begin
 select aq.id as turn,ao.id as choice into strict q
 from public.attempt_questions aq join public.answer_options ao on ao.exercise_id=aq.exercise_id
 where aq.attempt_id=aid and aq.status='pending' and ao.is_correct=ok
 order by aq.queue_position,ao.sort_order limit 1;
 perform public.submit_exercise_answer(aid,q.turn,jsonb_build_object('optionId',q.choice),5000,false,false);
end;
$$;
create temp table sessions(id uuid,kind text);
insert into sessions values(public.start_lesson_attempt('40000000-0000-4000-8000-000000000001'),'first');
select pg_temp.answer(id,false) from sessions where kind='first';
select is((public.practice_summary()->>'general')::int,0,'Incomplete path lesson excluded');
select pg_temp.answer(id,true) from sessions where kind='first';
select pg_temp.answer(id,true) from sessions where kind='first';
-- pgTAP runs in one transaction. Give answers distinct times to check recency.
update public.answer_events ev set created_at=now()-(10-q.queue_position)*interval '1 second'
 from public.attempt_questions q where ev.attempt_question_id=q.id and q.attempt_id=(select id from sessions where kind='first');
select is((public.practice_summary()->>'general')::int,2,'Two completed items');
select is((public.practice_summary()->>'weak')::int,1,'Missed and retried letter is weak');
select is((public.practice_summary()->>'mistakes')::int,1,'Recent mistake remains reviewable');
select is((select exercise_id from private.practice_items('general',now()) where review_rank=1),
 '60000000-0000-4000-8000-000000000001'::uuid,'Weakest letter first');
select is((select count(*) from private.practice_items('mistakes',now()+interval '15 days')),0::bigint,'Old mistake expires');
-- The first lesson already contributed study time. Measure only the practice delta.
create temp table before_practice as select public.study_seconds_today() as seconds;
insert into sessions values(public.start_practice('general'),'practice');
select is(public.start_practice('general'),(select id from sessions where kind='practice'),'Resume same queue');
insert into sessions values(public.start_lesson_attempt('40000000-0000-4000-8000-000000000002'),'next');
select is((select count(*) from public.attempt_questions where attempt_id=(select id from sessions where kind='next')),
 3::bigint,'One review between two new items');
update public.lesson_attempts set started_at=now()-interval '10 seconds' where id=(select id from sessions where kind='practice');
select pg_temp.answer(id,true) from sessions where kind='practice';
select pg_temp.answer(id,true) from sessions where kind='practice';
select is((select xp_earned from public.lesson_attempts where id=(select id from sessions where kind='practice')),2,'Reduced practice XP');
select is((select sum(completion_count) from public.lesson_progress where user_id=auth.uid()),1::bigint,'No lesson progression or replay count');
select is((select status::text from public.lesson_attempts where id=(select id from sessions where kind='next')),'in_progress','Path session remains intact');
-- Both practice answers use the same transaction timestamp. The first earns
-- at most five seconds, the second has no additional elapsed server time.
select is(
  public.study_seconds_today() - (select seconds from before_practice),
  least(5, floor(extract(epoch from now()-date_trunc('day',now(),'UTC')))::int),
  'Study time capped by submitted and server elapsed time'
);
insert into sessions values(public.start_practice('general'),'repeat');
select pg_temp.answer(id,true) from sessions where kind='repeat';
select pg_temp.answer(id,true) from sessions where kind='repeat';
select is((select xp_earned from public.lesson_attempts where id=(select id from sessions where kind='repeat')),0,'No duplicate daily XP');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001012',true);
select is((public.practice_summary()->>'general')::int,0,'Other learners cannot see the pool');
select * from finish();
rollback;
