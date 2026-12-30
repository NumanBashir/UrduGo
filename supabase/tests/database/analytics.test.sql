begin;
create extension if not exists pgtap with schema extensions;
select plan(21);
insert into auth.users(id,email,raw_user_meta_data) values
 ('00000000-0000-4000-8000-000000001301','analytics@urdugo.test','{}'),
 ('00000000-0000-4000-8000-000000001302','analyst@urdugo.test','{}');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001302',true);
insert into public.user_roles(user_id,role) values(auth.uid(),'admin');
create function pg_temp.metric(key_name text) returns integer language sql as $$
 select coalesce((select (x->>key_name)::integer from jsonb_array_elements(public.admin_analytics()) x
 where x->>'lesson_id'='40000000-0000-4000-8000-000000000001'),0)
$$;
create temp table baseline as select pg_temp.metric('starts') starts,pg_temp.metric('completed') completed,
 pg_temp.metric('lives') lives,pg_temp.metric('timed') timed;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001301',true);
update public.learner_profiles set age_confirmed_13_plus=true,onboarding_completed_at=now() where id=auth.uid();
select ok(not has_function_privilege('anon','public.learner_analytics(integer)','EXECUTE'),'Anonymous learner access denied');
select ok(not has_function_privilege('anon','public.admin_analytics(integer)','EXECUTE'),'Anonymous admin access denied');
select throws_ok($$select public.admin_analytics()$$,'42501','Admin access required','Admin check enforced');
select throws_ok($$select public.learner_analytics(999)$$,'22023','Invalid period','Bounded range');
select public.set_study_timezone('Pacific/Kiritimati');
select is(public.learner_analytics()#>>'{daily,0,day}',public.reward_summary()->>'today','Same local day as rewards');
select is(jsonb_array_length(public.learner_analytics(84)->'daily'),84,'Missing dates included');
select is(jsonb_array_length(public.learner_analytics()->'skills'),5,'All skill areas');
select is(public.learner_analytics()#>>'{skills,0,score}',null::text,'No evidence is not zero');
create temp table session_id as select public.start_lesson_attempt('40000000-0000-4000-8000-000000000001') as aid;
create function pg_temp.answer_event(ok boolean) returns void language plpgsql as $$
declare q record;
begin
 select aq.attempt_id,aq.id as turn,ao.id as choice into strict q
 from public.attempt_questions aq join public.answer_options ao on ao.exercise_id=aq.exercise_id
 where aq.attempt_id=(select aid from session_id) and aq.status='pending' and ao.is_correct=ok
 order by aq.queue_position,ao.sort_order limit 1;
 perform public.submit_exercise_answer(q.attempt_id,q.turn,jsonb_build_object('optionId',q.choice),5000,false,false);
end;
$$;
select pg_temp.answer_event(false);
select pg_temp.answer_event(true);
select pg_temp.answer_event(true);
create temp table snapshot as select public.learner_analytics() as r;
select is(r#>>'{skills,0,score}','67','One miss and two independent correct answers') from snapshot;
select is(r#>>'{skills,0,exercises}','2','Retry does not inflate distinct exercise count') from snapshot;
select is(r#>>'{skills,0,mistakes,0,misses}','1','Mistakes by question') from snapshot;
select is(r#>>'{daily,0,answers}','3','Retries count toward accuracy') from snapshot;
select is(r#>>'{daily,0,correct}','2','Daily correct count') from snapshot;
select is(r#>>'{weekly,0,xp}','10','First completion XP') from snapshot;
select is((select sum((x->>'done')::int) from snapshot,jsonb_array_elements(r->'sections') x),1::bigint,'One completed lesson');
update session_id set aid=public.start_practice('general');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001302',true);
select is(public.learner_analytics()#>>'{daily,0,answers}','0','Even admins see only their own learner history');
select is(pg_temp.metric('starts')-starts,1,'Practice excluded from lesson starts') from baseline;
select is(pg_temp.metric('completed')-completed,1,'Multiple answers count once') from baseline;
select is(pg_temp.metric('lives')-lives,1,'One life lost') from baseline;
select is(pg_temp.metric('timed')-timed,1,'Duration denominator') from baseline;
select throws_ok($$select public.admin_analytics(-1)$$,'22023','Invalid period','Reject invalid admin window');
select * from finish();
rollback;
