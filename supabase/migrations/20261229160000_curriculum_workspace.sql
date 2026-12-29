-- A shared private working copy keeps partially edited questions out of learner queries.
create table private.curriculum_revisions (
  revision bigint generated always as identity primary key,
  operation text not null,
  note text not null,
  author uuid references auth.users on delete set null,
  saved_at timestamptz not null default now(),
  snapshot jsonb not null
);
create table private.curriculum_imports (
  id bigint generated always as identity primary key,
  revision bigint references private.curriculum_revisions,
  author uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  source_name text not null,
  result text not null,
  details jsonb not null
);
revoke all on private.curriculum_imports from public,anon,authenticated;

create table private.report_resolutions (
  report_id uuid primary key references public.content_reports on delete cascade,
  reviewer uuid references auth.users on delete set null,
  resolution text not null check(length(trim(resolution)) between 1 and 1000),
  resolved_at timestamptz not null default now()
);
revoke all on private.curriculum_revisions,private.report_resolutions from public,anon,authenticated;

create table public.lesson_letters (
 lesson_id uuid not null references public.lessons on delete cascade,
 letter_id uuid not null references public.letters on delete restrict,
 primary key(lesson_id,letter_id)
);
alter table public.lesson_letters enable row level security;
revoke all on public.lesson_letters from public,anon,authenticated;
grant select on public.lesson_letters to authenticated;
create policy "Published lesson letters" on public.lesson_letters for select to authenticated
using (exists(select 1 from public.lessons where id=lesson_id and status='published')
 and exists(select 1 from public.letters where id=letter_id and status='published'));

-- Only these tables can ever be addressed by dynamic SQL, in FK order.
create function private.catalog_tables() returns text[] language sql immutable set search_path='' as $$
 select array['media_assets','tracks','sections','units','lessons','vocabulary_items','letters',
 'grammar_concepts','tags','exercises','answer_options','exercise_pairs','stories','assessments',
 'story_segments','letter_sounds','grammar_examples','vocabulary_alternatives',
 'lesson_letters','lesson_vocabulary','lesson_grammar_concepts','lesson_skills',
 'vocabulary_tags','letter_examples','exercise_accepted_answers','story_questions',
 'assessment_exercises','assessment_coverage']
$$;

create function private.read_catalog() returns jsonb language plpgsql set search_path='' as $$
declare tab text; rows_json jsonb; result jsonb:='{}'::jsonb;
begin
 foreach tab in array private.catalog_tables() loop
   execute format('select coalesce(jsonb_agg(obj order by obj::text),''[]''::jsonb)
     from (select to_jsonb(t)-''updated_at''-''created_at''-''published_at'' obj from public.%I t) r',tab)
     into rows_json;
   result:=result||jsonb_build_object(tab,rows_json);
 end loop;
 return result;
end;
$$;

create function private.apply_catalog(previous_data jsonb, next_data jsonb)
returns void language plpgsql set search_path='' as $$
declare
 tabs text[]:=private.catalog_tables();
 tab text;
 id_tables text[]:=tabs[1:array_position(tabs,'vocabulary_alternatives')];
 columns_sql text;
 updates_sql text;
 incoming jsonb;
 has_order boolean;
 has_status boolean;
 applied jsonb;
begin
 -- Serialize edits with learner attempts and protect cascades into history.
 lock table public.lesson_attempts, public.attempt_questions,public.lesson_progress,
   public.story_progress,public.assessment_attempts,private.learner_tracks in share mode;
 if exists (
   select 1 from public.lesson_attempts a where not exists(
     select 1 from jsonb_array_elements(next_data->'lessons') l where l->>'id'=a.lesson_id::text)
 ) or exists (
   select 1 from public.lesson_progress p where not exists(
     select 1 from jsonb_array_elements(next_data->'lessons') l where l->>'id'=p.lesson_id::text)
 ) or exists (
   select 1 from private.learner_tracks p where not exists(
     select 1 from jsonb_array_elements(next_data->'tracks') l where l->>'id'=p.track_id::text)
 ) or exists (
   select 1 from public.story_progress p where not exists(
     select 1 from jsonb_array_elements(next_data->'stories') s where s->>'id'=p.story_id::text)
 ) or exists (
   select 1 from public.assessment_attempts a where not exists(
     select 1 from jsonb_array_elements(next_data->'assessments') s where s->>'id'=a.assessment_id::text)
 ) then raise exception 'Learners have history here. Unpublish instead of deleting.'; end if;
 if exists(
   select 1 from jsonb_array_elements(previous_data->'media_assets') m
   where not exists(select 1 from jsonb_array_elements(next_data->'media_assets') n where n->>'id'=m->>'id')
   and (next_data-'media_assets')::text like '%'||(m->>'id')||'%'
 ) then raise exception 'Remove media references before deleting the asset.'; end if;
 -- Never swap question content or answer keys underneath a live attempt.
 foreach tab in array array['exercises','answer_options','exercise_pairs','exercise_accepted_answers'] loop
   if exists (
     with changes as (
       (select value from jsonb_array_elements(previous_data->tab) except select value from jsonb_array_elements(next_data->tab))
       union all
       (select value from jsonb_array_elements(next_data->tab) except select value from jsonb_array_elements(previous_data->tab))
     )
     select 1 from changes c join public.attempt_questions q on
       q.exercise_id::text=coalesce(c.value->>'exercise_id',c.value->>'id')
       join public.lesson_attempts a on a.id=q.attempt_id where a.status='in_progress'
   ) then raise exception 'Finish active attempts on changed questions before publishing.'; end if;
 end loop;

 -- Delete children first. Existing FK restrictions on questions and selected options remain active.
 for idx in reverse cardinality(tabs)..1 loop
   tab:=tabs[idx];
   if jsonb_typeof(next_data->tab) is distinct from 'array' then raise exception 'Missing collection %',tab; end if;
   if previous_data->tab=next_data->tab then continue; end if;
   if tab=any(id_tables) then
     execute format('delete from public.%I t where not exists (select 1 from jsonb_array_elements($1) n where (n->>''id'')::uuid=t.id)',tab)
       using next_data->tab;
   else
     execute format('delete from public.%I',tab);
   end if;
 end loop;
 foreach tab in array tabs loop
   if previous_data->tab=next_data->tab then continue; end if;
   select string_agg(format('%I',attname),',' order by attnum),
     string_agg(format('%1$I=excluded.%1$I',attname),',' order by attnum) filter(where attname<>'id'),
     bool_or(attname='sort_order'),bool_or(attname='status')
   into columns_sql,updates_sql,has_order,has_status
   from pg_catalog.pg_attribute
   where attrelid=format('public.%I',tab)::regclass and attnum>0 and not attisdropped
     and attname not in ('created_at','updated_at');
   incoming:=next_data->tab;
   if has_status then
     select coalesce(jsonb_agg(n || jsonb_build_object('published_at',
       case when n->>'status'='draft' then null else now() end)),'[]'::jsonb)
       into incoming from jsonb_array_elements(next_data->tab) n;
   end if;
   if tab=any(id_tables) then
     if has_order then
       execute format('update public.%1$I set sort_order=sort_order+1+greatest(
          (select coalesce(max(sort_order),0) from public.%1$I),
          (select coalesce(max((n->>''sort_order'')::integer),0) from jsonb_array_elements($1) n))',tab)
         using incoming;
     end if;
     if has_status then
       updates_sql:=replace(updates_sql,'published_at=excluded.published_at',
        'published_at=case when excluded.status=''draft'' then null else coalesce(current_row.published_at,excluded.published_at) end');
     end if;
     execute format('insert into public.%1$I as current_row (%2$s)
       select %2$s from jsonb_populate_recordset(null::public.%1$I,$1)
       on conflict(id) do update set %3$s',tab,columns_sql,updates_sql) using incoming;
   else
     execute format('insert into public.%1$I (%2$s) select %2$s from jsonb_populate_recordset(null::public.%1$I,$1)',tab,columns_sql) using incoming;
   end if;
 end loop;
 -- Reject implicit cascade or SET NULL changes that were absent from the reviewed diff.
 applied:=private.read_catalog();
 foreach tab in array tabs loop
   if jsonb_array_length(applied->tab)<>jsonb_array_length(next_data->tab)
      or not (applied->tab @> next_data->tab) then
     raise exception 'Unexpected changes to %. Check references and required fields.',tab;
   end if;
 end loop;
 if exists(select 1 from public.exercises e where e.status='published' and
   (e.config ?| array['acceptedAnswers','correctOrder','answer'] or
   exists(select 1 from public.assessments a join public.assessment_exercises x on x.assessment_id=a.id
    where x.exercise_id=e.id and a.lesson_id<>e.lesson_id))) then
   raise exception 'Check exercise configuration and assessment references.'; end if;
end;
$$;
revoke all on function private.catalog_tables(),private.read_catalog(),private.apply_catalog(jsonb,jsonb) from public,anon,authenticated;

insert into private.curriculum_revisions(operation,note,snapshot)
values ('release','Original curriculum',private.read_catalog());

create function public.admin_curriculum(command text,expected bigint default null,payload jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 latest private.curriculum_revisions%rowtype;
 released private.curriculum_revisions%rowtype;
 content jsonb;
 memo text:=left(coalesce(payload->>'note',command),500);
 target uuid;
begin
 if not private.is_admin() then raise exception 'Admin access required' using errcode='42501'; end if;
 if command<>'read' then perform pg_advisory_xact_lock(2912202611); end if;
 select * into latest from private.curriculum_revisions order by revision desc limit 1;
 select * into released from private.curriculum_revisions where operation='release' order by revision desc limit 1;
 if command='read' then
   return jsonb_build_object('revision',latest.revision,'release',released.revision,'catalog',latest.snapshot,
    'history',(select jsonb_agg(to_jsonb(h) order by revision desc) from
       (select revision,operation,note,saved_at from private.curriculum_revisions) h),
    'imports',coalesce((select jsonb_agg(to_jsonb(i) order by i.id desc)
       from (select id,revision,source_name,result,details,created_at from private.curriculum_imports order by id desc limit 25) i),'[]'::jsonb),
    'reports',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'reason',r.reason,'details',r.details,
      'date',r.created_at,'exercise',q.exercise_id,'resolution',s.resolution) order by r.created_at desc)
      from public.content_reports r join public.attempt_questions q on q.id=r.attempt_question_id
      left join private.report_resolutions s on s.report_id=r.id),'[]'::jsonb));
 end if;
 if command='version' then
   select snapshot into strict content from private.curriculum_revisions where revision=expected;
   return content;
 end if;
 if expected is distinct from latest.revision then raise exception 'Draft changed. Reload before saving.'; end if;
 if command='rejected' then
   insert into private.curriculum_imports(author,source_name,result,details)
   values(auth.uid(),left(coalesce(payload->>'file','Pasted JSON'),160),'rejected',jsonb_build_array(left(payload->>'error',2000)));
   return jsonb_build_object('revision',latest.revision);
 elsif command in ('resolve','reopen') then
   target:=(payload->>'id')::uuid;
   if command='reopen' then delete from private.report_resolutions where report_id=target;
   else insert into private.report_resolutions(report_id,reviewer,resolution) values(target,auth.uid(),payload->>'resolution')
    on conflict(report_id) do update set reviewer=excluded.reviewer,resolution=excluded.resolution,resolved_at=now();
   end if;
   return jsonb_build_object('revision',latest.revision);
 elsif command='release' then
   if released.snapshot<>private.read_catalog() then raise exception 'Live catalog changed outside this workspace. Review before publishing.'; end if;
   perform private.apply_catalog(released.snapshot,latest.snapshot);
   content:=private.read_catalog();
 elsif command='restore' then
   select snapshot into strict content from private.curriculum_revisions where revision=(payload->>'revision')::bigint;
 elsif command in ('draft','import','bulk') then
   content:=payload->'catalog';
   if jsonb_typeof(content) is distinct from 'object' or not (content ?& private.catalog_tables()) then raise exception 'Incomplete curriculum'; end if;
   if exists(select 1 from unnest(private.catalog_tables()) tab
     where jsonb_typeof(content->tab) is distinct from 'array')
     or (content - private.catalog_tables())<>'{}'::jsonb then raise exception 'Invalid collections'; end if;
   if command='bulk' then
     insert into private.curriculum_revisions(operation,note,snapshot,author)
       values('backup','Automatic export before section import',latest.snapshot,auth.uid());
   end if;
 else raise exception 'Unknown workspace command'; end if;
 insert into private.curriculum_revisions(operation,note,snapshot,author)
 values(command,memo,content,auth.uid()) returning revision into expected;
 if command in ('import','bulk') then
   insert into private.curriculum_imports(revision,author,source_name,result,details)
   values(expected,auth.uid(),left(coalesce(payload->>'file','Pasted JSON'),160),command,coalesce(payload->'changes','[]'::jsonb));
 end if;
 return jsonb_build_object('revision',expected);
end;
$$;
revoke all on function public.admin_curriculum(text,bigint,jsonb) from public,anon;
grant execute on function public.admin_curriculum(text,bigint,jsonb) to authenticated;
