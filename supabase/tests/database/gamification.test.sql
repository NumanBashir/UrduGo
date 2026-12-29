begin;
create extension if not exists pgtap with schema extensions;
select plan(23);
insert into auth.users(id,email,raw_user_meta_data) values
 ('00000000-0000-4000-8000-000000001201','reward1@urdugo.test','{}'),
 ('00000000-0000-4000-8000-000000001202','reward2@urdugo.test','{}');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001201',true);
update public.learner_profiles set display_name='Test learner',age_confirmed_13_plus=true,onboarding_completed_at=now() where id=auth.uid();
select is(public.reward_summary()->>'joined','false','Participation defaults to private');
select is(jsonb_array_length(public.reward_summary()->'badges'),10,'Ten achievement definitions');
select throws_ok($$select public.set_study_timezone('Fake/City')$$,'22023','Choose a valid time zone.','Unknown zone rejected');
select public.set_study_timezone('Pacific/Kiritimati');
select is(public.reward_summary()->>'today',((now() at time zone 'Pacific/Kiritimati')::date)::text,'Local date across midnight');
select public.set_study_timezone('UTC',true);
select is(public.reward_summary()->>'zone','Pacific/Kiritimati','Device detection never overrides the learner');
-- Keep the ten-second test interval away from local midnight.
select public.set_study_timezone(case when extract(hour from now() at time zone 'UTC')=0 then 'Asia/Karachi' else 'UTC' end);
create temp table calendar as select (public.reward_summary()->>'today')::date as today;
insert into private.study_days(user_id,study_date,target_minutes,active_ms)
 select auth.uid(),today-i,5,300000 from calendar,generate_series(1,6) i;
select is(public.reward_summary()->>'current','6','Yesterday keeps streak alive');
insert into private.study_days(user_id,study_date,target_minutes,active_ms)
 select auth.uid(),today,5,290000 from calendar;
update public.learner_preferences set daily_goal_minutes=15 where user_id=auth.uid();
select is(public.reward_summary()->>'minutes','5','Started day keeps original goal');
create temp table session_ids as select public.start_lesson_attempt('40000000-0000-4000-8000-000000000001') as aid;
update public.lesson_attempts set started_at=now()-interval '10 seconds' where id=(select aid from session_ids);
create function pg_temp.answer_reward() returns void language plpgsql as $$
declare turn_id uuid; choice uuid; session_id uuid;
begin
 select aid into session_id from session_ids;
 select q.id,a.id into strict turn_id,choice from public.attempt_questions q
 join public.answer_options a on a.exercise_id=q.exercise_id and a.is_correct
 where q.attempt_id=session_id and q.status='pending' order by q.queue_position limit 1;
 perform public.submit_exercise_answer(session_id,turn_id,jsonb_build_object('optionId',choice),3600000,false,false);
end;
$$;
select pg_temp.answer_reward();
select is(public.study_seconds_today(),300,'Inflated response capped by elapsed time');
select is(public.reward_summary()->>'current','7','Goal credit extends streak immediately');
select is(public.reward_summary()->>'goalAttempt',(select aid::text from session_ids),'Goal attributed to crossing attempt');
select pg_temp.answer_reward();
select is(public.study_seconds_today(),300,'No overlapping credit');
select is(public.reward_summary()->>'xp','20','First completion and one consistency bonus');
select is((select count(*) from private.earned_badges where user_id=auth.uid()),3::bigint,'First, perfect and week badges');
select is((select current_days from private.streaks(auth.uid(),(select today+2 from calendar))),0,'Missing a full day ends the streak');
select is((select best_days from private.streaks(auth.uid(),(select today+2 from calendar))),7,'Best streak survives gaps');
update session_ids set aid=public.start_lesson_attempt('40000000-0000-4000-8000-000000000001');
select pg_temp.answer_reward();
select pg_temp.answer_reward();
select is(public.reward_summary()->>'xp','20','Replays never repeat bonuses or completion XP');
select is((select count(*) from public.weekly_leaderboard()),0::bigint,'Opted-out learners cannot browse scores');
update public.learner_preferences set leaderboard_opt_in=true where user_id=auth.uid();
select is((select xp from public.weekly_leaderboard() where display_name='Test learner'),20::bigint,'Weekly score includes bonus');
select is((select count(*) from jsonb_object_keys((select to_jsonb(b) from public.weekly_leaderboard() b limit 1))),3::bigint,'Only name, rank and score');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001202',true);
update public.learner_preferences set leaderboard_opt_in=true where user_id=auth.uid();
select is(public.reward_summary()->>'xp','0','Private rewards scoped to viewer');
update public.learner_preferences set leaderboard_opt_in=false where user_id='00000000-0000-4000-8000-000000001201';
select is((select count(*) from public.weekly_leaderboard() where display_name='Test learner'),0::bigint,'Opt-out removes results for others');
select ok(not has_table_privilege('authenticated','private.earned_badges','INSERT'),'Learner cannot mint badges');
select ok(not has_function_privilege('anon','public.weekly_leaderboard()','EXECUTE'),'Anonymous leaderboard access denied');
select * from finish();
rollback;
