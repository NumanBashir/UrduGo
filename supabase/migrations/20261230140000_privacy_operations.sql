-- No personal text, answer bodies or object paths in operational records.
create table private.operation_log (
  id bigint generated always as identity primary key,
  happened_at timestamptz not null default now(),
  actor uuid references auth.users(id) on delete set null,
  operation text not null,
  resource text not null
);
create table private.write_windows (
  learner uuid references auth.users(id) on delete cascade,
  action text,
  minute timestamptz not null,
  hits integer not null,
  primary key (learner,action)
);
create table private.weekly_exports (
  week_of date primary key,
  saved_at timestamptz not null default now(),
  catalog jsonb not null
);
create table private.upload_permits (
  actor uuid references auth.users(id) on delete cascade,
  object_name text primary key,
  expires_at timestamptz not null default now()+interval '5 minutes'
);
-- Private tables are only accessed through narrowly scoped definer functions.
revoke all on all tables in schema private from public,anon,authenticated;
do $$
declare tab text;
begin
  for tab in select tablename from pg_tables where schemaname='private' loop
    execute format('alter table private.%I enable row level security',tab);
  end loop;
end $$;

create function private.consume_write(action_name text, ceiling integer)
returns void language plpgsql security definer set search_path='' as $$
declare
  actor_id uuid := auth.uid();
  bucket timestamptz := date_trunc('minute',clock_timestamp());
  used integer;
begin
  if actor_id is null then raise insufficient_privilege; end if;
  insert into private.write_windows as w values(actor_id,action_name,bucket,1)
  on conflict (learner,action) do update set minute=excluded.minute,
    hits=case when w.minute=excluded.minute then w.hits+1 else 1 end
  returning hits into used;
  if used>ceiling then raise exception 'Please wait a minute.' using errcode='PT429'; end if;
end $$;

create function private.bound_write() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is not null then perform private.consume_write(tg_table_name,tg_argv[0]::int); end if;
  return new;
end $$;
create trigger limit_answers before insert on public.answer_events for each row execute function private.bound_write('120');
create trigger limit_starts before insert on public.lesson_attempts for each row execute function private.bound_write('30');
create trigger limit_reports before insert on public.content_reports for each row execute function private.bound_write('8');
create trigger limit_profile before update on public.learner_profiles for each row execute function private.bound_write('30');
create trigger limit_settings before update on public.learner_preferences for each row execute function private.bound_write('60');
alter table public.answer_events add constraint bounded_submission check(octet_length(submitted_answer::text)<=65536) not valid;
revoke insert on public.content_reports from authenticated;
grant insert(user_id,attempt_question_id,reason,details) on public.content_reports to authenticated;

-- One record per SQL statement for direct administrative writes. The workspace
-- wrapper below additionally identifies the user-facing action and revision.
create function private.audit_change() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  insert into private.operation_log(actor,operation,resource)
  values((select id from auth.users where id=auth.uid()),tg_op,tg_table_name);
  return null;
end $$;
do $$
declare tab text;
begin
  foreach tab in array (private.catalog_tables() || array['user_roles','content_versions']) loop
    execute format('create trigger record_change after insert or update or delete on public.%I for each statement execute function private.audit_change()',tab);
  end loop;
end $$;

alter function public.admin_curriculum(text,bigint,jsonb) set schema private;
revoke all on function private.admin_curriculum(text,bigint,jsonb) from public,anon,authenticated;
create function public.admin_curriculum(command text,expected bigint default null,payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
  if not private.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
  if command is null or command not in ('read','version','draft','bulk','import','restore','release','resolve','reopen','rejected')
    or jsonb_typeof(payload) is distinct from 'object' or octet_length(payload::text)>16777216 then
    raise exception 'Invalid workspace request' using errcode='22023';
  end if;
  if command not in ('read','version') then
    perform private.consume_write('workspace',30);
    if command in ('draft','bulk','import') and exists(
      select 1 from unnest(private.catalog_tables()) as c(tab)
      where jsonb_typeof(payload->'catalog'->c.tab) is distinct from 'array'
        or jsonb_path_exists(payload->'catalog'->c.tab,'$[*] ? (@.type() != "object")')
    ) then raise exception 'Invalid catalog rows' using errcode='22023'; end if;
  end if;
  result:=private.admin_curriculum(command,expected,payload);
  if command<>'read' then
    insert into private.operation_log(actor,operation,resource)
    values(auth.uid(),command,'curriculum/'||coalesce(result->>'revision',expected::text,'unknown'));
  end if;
  return result;
end $$;

-- Existing content remains readable. New objects use generated, immutable names.
drop policy "Admins can manage UrduGo media" on storage.objects;
create policy "Admins can read private media" on storage.objects for select to authenticated
using(bucket_id='private-media' and (select private.is_admin()));
create function private.permitted_upload(object_path text) returns boolean
language sql stable security definer set search_path='' as $$
  select private.is_admin() and exists(select from private.upload_permits
    where object_name=object_path and actor=auth.uid() and expires_at>now())
$$;
revoke all on function private.permitted_upload(text) from public,anon;
grant execute on function private.permitted_upload(text) to authenticated;
create policy "Admins can add curriculum media" on storage.objects for insert to authenticated
with check (bucket_id='public-media' and private.permitted_upload(name));
update storage.buckets set file_size_limit=10485760,
 allowed_mime_types=array['image/jpeg','image/png','image/webp','audio/mpeg','audio/wav','audio/ogg']
 where id in ('public-media','private-media');
create function public.authorize_media_upload(extension text) returns text
language plpgsql security definer set search_path='' as $$
declare object_path text;
begin
  if not private.is_admin() then raise insufficient_privilege; end if;
  if extension is null or extension not in ('jpg','png','webp','mp3','wav','ogg') then
    raise exception 'Unsupported format' using errcode='22023';
  end if;
  perform private.consume_write('upload',12);
  object_path:='curriculum/'||gen_random_uuid()::text||'.'||extension;
  delete from private.upload_permits where expires_at<=now();
  insert into private.upload_permits(actor,object_name) values(auth.uid(),object_path);
  insert into private.operation_log(actor,operation,resource) values(auth.uid(),'authorize upload','public-media');
  return object_path;
end $$;

create function public.export_learner_data() returns jsonb
language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid();
begin
  if not exists(select from auth.users where id=me) then raise insufficient_privilege; end if;
  perform private.consume_write('export',3);
  insert into private.operation_log(actor,operation,resource) values(me,'export','learner');
  return (
    with attempts as (select * from public.lesson_attempts where user_id=me)
    select jsonb_build_object(
      'version',1,'exportedAt',now(),
      'identity',(select jsonb_build_object('id',id,'email',email,'createdAt',created_at) from auth.users where id=me),
      'profile',(select to_jsonb(p) from public.learner_profiles p where id=me),
      'preferences',(select to_jsonb(p) from public.learner_preferences p where user_id=me),
      'roles',array(select role from public.user_roles where user_id=me),
      'stats',(select to_jsonb(s) from public.learner_stats s where user_id=me),
      'tracks',array(select to_jsonb(t) from private.learner_tracks t where user_id=me),
      'progress',array(select to_jsonb(p) from public.lesson_progress p where user_id=me),
      'stories',array(select to_jsonb(p) from public.story_progress p where user_id=me),
      'assessments',array(select to_jsonb(p) from public.assessment_attempts p where user_id=me),
      'attempts',array(select to_jsonb(a) from attempts a order by started_at),
      'questions',array(select to_jsonb(q) from public.attempt_questions q join attempts a on a.id=q.attempt_id),
      'answers',array(select to_jsonb(e) from public.answer_events e join attempts a on a.id=e.attempt_id order by e.created_at),
      'reports',array(select to_jsonb(r) from public.content_reports r where user_id=me),
      'studyDays',array(select to_jsonb(d) from private.study_days d where user_id=me order by study_date),
      'achievements',array(select to_jsonb(b) from private.earned_badges b where user_id=me)
    )
  );
end $$;

-- Check the session's original creation time. Refreshing a JWT is not a new sign-in.
create function public.delete_my_account(confirmation text,account_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare me uuid := auth.uid();
begin
  if me is null or me is distinct from account_id or confirmation is distinct from 'DELETE MY ACCOUNT' then
    raise exception 'Invalid confirmation' using errcode='42501';
  end if;
  if not exists(select from auth.sessions s where s.user_id=me
    and s.id=(auth.jwt()->>'session_id')::uuid and s.created_at>=now()-interval '10 minutes'
    and (s.not_after is null or s.not_after>now())) then
    raise exception 'Sign in again' using errcode='PT401';
  end if;
  delete from public.content_reports where user_id=me;
  delete from auth.users where id=me;
  if not found then raise insufficient_privilege; end if;
  insert into private.operation_log(operation,resource) values('delete','account');
  return true;
end $$;

create function private.save_weekly_export() returns void
language plpgsql security definer set search_path='' as $$
declare this_week date:=date_trunc('week',now() at time zone 'UTC')::date;
begin
  insert into private.weekly_exports(week_of,catalog) values(this_week,private.read_catalog())
    on conflict(week_of) do nothing;
  delete from private.weekly_exports where week_of<this_week-77;
end $$;
revoke all on function private.consume_write(text,integer),private.bound_write(),private.audit_change(),
  private.save_weekly_export() from public,anon,authenticated;
revoke all on function public.export_learner_data(),public.delete_my_account(text,uuid),
  public.admin_curriculum(text,bigint,jsonb),public.authorize_media_upload(extension text) from public,anon;
grant execute on function public.export_learner_data(),public.delete_my_account(text,uuid),
  public.admin_curriculum(text,bigint,jsonb),public.authorize_media_upload(extension text) to authenticated;

-- Anonymous readiness check, no per-learner data or schema details in the response.
create function public.app_ready() returns boolean language sql stable security definer set search_path='' as $$
  select to_regprocedure('public.learning_access()') is not null
    and to_regprocedure('public.reward_summary()') is not null
    and to_regprocedure('public.learner_analytics(integer)') is not null
    and to_regprocedure('public.admin_analytics(integer)') is not null
    and exists(select from public.tracks where status='published')
    and (select count(*)=2 from storage.buckets where id in ('public-media','private-media'))
$$;
revoke all on function public.app_ready() from public;
grant execute on function public.app_ready() to anon,authenticated;
select private.save_weekly_export();

-- In-database copies complement off-site exports. Only the migration owner
-- schedules and runs this job. Other PostgreSQL installations can use cron.
do $$
begin
  if exists(select from pg_available_extensions where name='pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('urdugo-weekly-curriculum','15 3 * * 1','select private.save_weekly_export()');
  end if;
end $$;

-- Reports and aggregate analytics are sufficient for the admin workspace.
drop policy "Admins can read learner profiles" on public.learner_profiles;
drop policy "Admins can read learner preferences" on public.learner_preferences;
drop policy "Admins can read learner stats" on public.learner_stats;
drop policy "Admins can read lesson progress" on public.lesson_progress;
drop policy "Admins can read lesson attempts" on public.lesson_attempts;
drop policy "Admins can read attempt questions" on public.attempt_questions;
drop policy "Admins can read answer events" on public.answer_events;
drop policy "Admins can read story progress" on public.story_progress;
drop policy "Admins can read assessment attempts" on public.assessment_attempts;
