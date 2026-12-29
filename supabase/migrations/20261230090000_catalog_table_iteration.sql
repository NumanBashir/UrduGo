-- Use the same scalar lookup as the reverse deletion loop. The PL/pgSQL
-- checker can otherwise substitute the entire constant array for a table name.
create or replace function private.read_catalog() returns jsonb language plpgsql set search_path='' as $$
declare
 tabs text[]:=private.catalog_tables();
 tab text;
 rows_json jsonb;
 result jsonb:='{}'::jsonb;
begin
 for idx in 1..cardinality(tabs) loop
   tab:=tabs[idx];
   execute format('select coalesce(jsonb_agg(obj order by obj::text),''[]''::jsonb)
     from (select to_jsonb(t)-''updated_at''-''created_at''-''published_at'' obj from public.%I t) r',tab)
     into rows_json;
   result:=result||jsonb_build_object(tab,rows_json);
 end loop;
 return result;
end;
$$;

create or replace function private.apply_catalog(previous_data jsonb, next_data jsonb)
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
 for idx in 1..cardinality(tabs) loop
   tab:=tabs[idx];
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
 for idx in 1..cardinality(tabs) loop
   tab:=tabs[idx];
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
