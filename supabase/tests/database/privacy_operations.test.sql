begin;
create extension if not exists pgtap with schema extensions;
select plan(32);
insert into auth.users(id,email,raw_user_meta_data) values
 ('00000000-0000-4000-8000-000000001401','privacy@urdugo.test','{}'),
 ('00000000-0000-4000-8000-000000001402','private-admin@urdugo.test','{}');
insert into public.user_roles(user_id,role) values('00000000-0000-4000-8000-000000001402','admin');
insert into auth.sessions(id,user_id,created_at,updated_at)
 values('00000000-0000-4000-8000-000000001403','00000000-0000-4000-8000-000000001401',now()-interval '11 minutes',now());
select ok(not exists(select from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname in ('public','private') and c.relkind='r' and not c.relrowsecurity),'All application tables enforce RLS');
select ok(not exists(select from pg_tables t cross join (values('anon'),('authenticated')) roles(r)
 where schemaname='private' and has_table_privilege(r,format('%I.%I',schemaname,tablename),'SELECT,INSERT,UPDATE,DELETE')),'Private tables closed to browser roles');
select ok(not exists(select from pg_tables where schemaname='public' and
 has_any_column_privilege('anon',format('%I.%I',schemaname,tablename),'INSERT,UPDATE') or
 (schemaname='public' and has_table_privilege('anon',format('%I.%I',schemaname,tablename),'DELETE'))),'No anonymous writes');
select ok(not exists(select from pg_tables where schemaname in ('public','private') and
 has_table_privilege('authenticated',format('%I.%I',schemaname,tablename),'TRUNCATE')),'No browser truncation');
select ok(not has_function_privilege('authenticated','private.admin_curriculum(text,bigint,jsonb)','execute'),'Private helper cannot bypass validation');
select ok(not has_function_privilege('anon','public.export_learner_data()','execute'),'No anonymous export');
select ok(not has_function_privilege('anon','public.delete_my_account(text,uuid)','execute'),'No anonymous deletion');
-- Probe every table with the current role including column-only grants.
create function pg_temp.probe_access() returns boolean language plpgsql as $$
declare tab record; allowed text; ref text;
begin
 for tab in select n.nspname as schemaname,c.relname as tablename,c.oid from pg_class c join pg_namespace n on n.oid=c.relnamespace where c.relkind='r' and n.nspname in ('public','private') loop
  ref:=format('%I.%I',tab.schemaname,tab.tablename);
  select string_agg(quote_ident(attname),',') into allowed from pg_attribute
    where attrelid=tab.oid and attnum>0 and not attisdropped and has_column_privilege(attrelid,attnum,'SELECT');
  if allowed is null then
    begin
      execute format('select * from %s limit 1',ref);
      return false;
    exception when insufficient_privilege then null;
    end;
  else
    if tab.schemaname='private' then return false; end if;
    execute format('select %s from %s limit 1',allowed,ref);
  end if;
 end loop;
 return true;
end $$;
set local role anon;
select ok(pg_temp.probe_access(),'Anonymous table access matrix');
select ok(public.app_ready(),'Minimal readiness signal');
select is_empty($$select name from storage.objects where bucket_id='private-media'$$,'No anonymous private media');
select throws_ok($$insert into storage.objects(bucket_id,name) values('private-media','x')$$,'42501',null,'Anonymous private writes denied');
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001401',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000001401","session_id":"00000000-0000-4000-8000-000000001403"}',true);
update public.learner_profiles set age_confirmed_13_plus=true,onboarding_completed_at=now() where id=auth.uid();
create temp table privacy_session as select public.start_lesson_attempt('40000000-0000-4000-8000-000000000001') as aid;
insert into public.content_reports(user_id,attempt_question_id,reason,details)
 select auth.uid(),id,'other','Private report' from public.attempt_questions where attempt_id=(select aid from privacy_session) limit 1;
set local role authenticated;
select ok(pg_temp.probe_access(),'Learner table access matrix');
select throws_ok($$select public.authorize_media_upload('jpg')$$,'42501',null,'No learner permit');
select throws_ok($$insert into storage.objects(bucket_id,name) values('public-media','curriculum/private.jpg')$$,'42501',null,'No learner uploads');
select is_empty($$select name from storage.objects where bucket_id='private-media'$$,'Learners cannot read private originals');
select is(public.export_learner_data()#>>'{identity,email}','privacy@urdugo.test','Self identity only');
select is(jsonb_array_length(public.export_learner_data()->'attempts'),1,'Own session exported');
select is(public.export_learner_data()#>>'{reports,0,details}','Private report','Report included');
select throws_ok($$select public.export_learner_data()$$,'PT429',null,'Export limit enforced');
select throws_ok($$select public.delete_my_account('DELETE MY ACCOUNT','00000000-0000-4000-8000-000000001402')$$,'42501',null,'Cannot delete a different account');
select throws_ok($$select public.delete_my_account('DELETE',auth.uid())$$,'42501',null,'Exact confirmation required');
select throws_ok($$select public.delete_my_account('DELETE MY ACCOUNT',auth.uid())$$,'PT401',null,'Old session cannot delete');
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001402',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000001402"}',true);
set local role authenticated;
select ok(pg_temp.probe_access(),'Admin table access matrix');
select is_empty($$select id from public.lesson_attempts where user_id<>auth.uid()$$,'Admin cannot browse personal sessions');
select throws_ok($$select public.authorize_media_upload('../bad')$$,'22023',null,'Reject unsafe upload extension');
select throws_ok($$insert into storage.objects(bucket_id,name) values('public-media','curriculum/unapproved.jpg')$$,'42501',null,'Admin needs an upload permit');
select set_config('test.permit',public.authorize_media_upload('jpg'),true);
select lives_ok($$insert into storage.objects(bucket_id,name) values('public-media',current_setting('test.permit'))$$,'Permitted new upload');
reset role;
select ok(exists(select from private.operation_log where actor=auth.uid() and operation='authorize upload'),'Audit entry for upload');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000001401',true);
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000001401","session_id":"00000000-0000-4000-8000-000000001403"}',true);
update auth.sessions set created_at=now() where user_id=auth.uid();
set local role authenticated;
select ok(public.delete_my_account('DELETE MY ACCOUNT',auth.uid()),'Recent session can delete itself');
reset role;
select ok(not exists(select from auth.users where id=auth.uid()) and not exists(select from public.lesson_attempts where user_id=auth.uid())
 and not exists(select from public.content_reports where user_id=auth.uid()) and not exists(select from private.operation_log where actor=auth.uid()),'Identity, history, reports and actor links removed');
select ok(exists(select from private.operation_log where operation='delete' and resource='account' and actor is null),'Anonymous deletion record survives');
select ok(exists(select from private.weekly_exports where catalog ?& private.catalog_tables()),'Complete curriculum backup');
select * from finish();
rollback;
