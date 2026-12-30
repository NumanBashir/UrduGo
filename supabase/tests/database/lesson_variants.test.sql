begin;
create extension if not exists pgtap with schema extensions;
select plan(6);
insert into auth.users(id,email,raw_user_meta_data)
values ('00000000-0000-4000-8000-000000001551','variants@urdugo.test','{}'),
       ('00000000-0000-4000-8000-000000001552','variants2@urdugo.test','{}');
update public.learner_profiles set age_confirmed_13_plus=true,onboarding_completed_at=now()
where id in ('00000000-0000-4000-8000-000000001551','00000000-0000-4000-8000-000000001552');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001551',true);

-- Use the two seeded exercises as alternatives for one position.
update public.exercises set config=config||'{"variantGroup":"test"}'::jsonb
where lesson_id='40000000-0000-4000-8000-000000000001';
create temp table turns(n int, aid uuid);
insert into turns values(1,public.start_lesson_attempt('40000000-0000-4000-8000-000000000001'));
select is((select count(*) from public.attempt_questions where attempt_id=(select aid from turns where n=1)),1::bigint,'One candidate per slot');
select is((select exercise_id from public.attempt_questions where attempt_id=(select aid from turns where n=1) and queue_position=0),
 '60000000-0000-4000-8000-000000000001'::uuid,'First presentation follows author order');
select public.submit_exercise_answer(q.attempt_id,q.id,jsonb_build_object('optionId',o.id),3000,false,false)
 from public.attempt_questions q join public.answer_options o on o.exercise_id=q.exercise_id
 where q.attempt_id=(select aid from turns where n=1) and not o.is_correct limit 1;
select is((select count(*) from public.attempt_questions where attempt_id=(select aid from turns where n=1)
  and exercise_id='60000000-0000-4000-8000-000000000001' and occurrence=2),1::bigint,'Miss retries the exact same question');
insert into turns values(2,public.start_lesson_attempt('40000000-0000-4000-8000-000000000001'));
select is((select exercise_id from public.attempt_questions where attempt_id=(select aid from turns where n=2) and queue_position=0),
 '60000000-0000-4000-8000-000000000002'::uuid,'Next attempt prefers unseen candidate');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001552',true);
insert into turns values(3,public.start_lesson_attempt('40000000-0000-4000-8000-000000000001'));
select is((select exercise_id from public.attempt_questions where attempt_id=(select aid from turns where n=3) and queue_position=0),
 '60000000-0000-4000-8000-000000000001'::uuid,'Another learner starts independently');
update public.exercises set config=config-'variantGroup' where lesson_id='40000000-0000-4000-8000-000000000001';
insert into turns values(4,public.start_lesson_attempt('40000000-0000-4000-8000-000000000001'));
select is((select count(*) from public.attempt_questions where attempt_id=(select aid from turns where n=4)),2::bigint,'Ungrouped questions are retained');
select * from finish();
rollback;
