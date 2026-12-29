begin;
create extension if not exists pgtap with schema extensions;
select plan(15);
insert into auth.users(id,email,raw_user_meta_data)
values ('00000000-0000-4000-8000-000000000911','author@urdugo.test','{}');
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000911',true);
set local role authenticated;
select throws_ok($$select public.admin_curriculum('read')$$,'42501','Admin access required','Learners cannot read drafts or answer keys');
select throws_ok($$select public.admin_curriculum('release',1)$$,'42501','Admin access required','Learners cannot publish');
reset role;
insert into public.user_roles(user_id,role) values(auth.uid(),'admin');
-- Use the current live snapshot even when a developer has a draft in progress.
create temporary table baseline as
select jsonb_build_object('catalog',snapshot,'revision',revision) as state
from private.curriculum_revisions where operation='release' order by revision desc limit 1;
create function pg_temp.rev() returns bigint language sql as $$
 select (public.admin_curriculum('read')->>'revision')::bigint
$$;
select is(
  array(select jsonb_object_keys(private.read_catalog()) order by 1),
  array(select unnest(private.catalog_tables()) order by 1),
  'Every allowlisted table is a separate catalog collection'
);
select is((select state->'catalog' from baseline),private.read_catalog(),'Original curriculum captured');
select public.admin_curriculum('draft',pg_temp.rev(),jsonb_build_object('catalog',
  jsonb_set((select state->'catalog' from baseline),'{tracks,0,title}','"Edited track"')));
select is(private.read_catalog(),(select state->'catalog' from baseline),'Saving a draft leaves learners unchanged');
select throws_ok($$select public.admin_curriculum('release',-1)$$,'P0001','Draft changed. Reload before saving.','Stale release blocked');
select public.admin_curriculum('release',pg_temp.rev());
select is(private.read_catalog()#>>'{tracks,0,title}','Edited track','Release applies the edit');
select is(public.admin_curriculum('version',(select (state->>'revision')::bigint from baseline)),
  (select state->'catalog' from baseline),'Earlier version is unchanged');
select public.admin_curriculum('restore',pg_temp.rev(),jsonb_build_object('revision',(select state->'revision' from baseline)));
select is(private.read_catalog()#>>'{tracks,0,title}','Edited track','Restore creates a draft');
select public.admin_curriculum('release',pg_temp.rev());
select is(private.read_catalog(),(select state->'catalog' from baseline),'Releasing a restoration recovers the original');
select public.admin_curriculum('bulk',pg_temp.rev(),jsonb_build_object('catalog',(select state->'catalog' from baseline)));
select is(public.admin_curriculum('read')#>>'{history,1,operation}','backup','Bulk import makes a backup');
select is(public.admin_curriculum('read')#>>'{history,0,operation}','bulk','Import is logged');

insert into public.lesson_attempts(id,user_id,lesson_id)
values('99000000-0000-4000-8000-000000000911',auth.uid(),'40000000-0000-4000-8000-000000000001');
insert into public.attempt_questions(id,attempt_id,exercise_id,queue_position)
values('99000000-0000-4000-8000-000000000912','99000000-0000-4000-8000-000000000911','60000000-0000-4000-8000-000000000001',0);
insert into public.content_reports(id,user_id,attempt_question_id,reason,details)
values('99000000-0000-4000-8000-000000000913',auth.uid(),'99000000-0000-4000-8000-000000000912','audio','Check pronunciation');
select public.admin_curriculum('resolve',pg_temp.rev(),'{"id":"99000000-0000-4000-8000-000000000913","resolution":"Reviewed"}');
select is((select resolution from private.report_resolutions where report_id='99000000-0000-4000-8000-000000000913'),'Reviewed','Resolution recorded');
select public.admin_curriculum('reopen',pg_temp.rev(),'{"id":"99000000-0000-4000-8000-000000000913"}');
select ok(not exists(select from private.report_resolutions where report_id='99000000-0000-4000-8000-000000000913'),'Report can reopen');
select throws_ok($$select private.apply_catalog(private.read_catalog(),jsonb_set(private.read_catalog(),'{lessons}','[]'))$$,
 'P0001','Learners have history here. Unpublish instead of deleting.','History prevents deletion');
set constraints all immediate;
select * from finish();
rollback;
