-- Run on local Supabase only. Every destination is a new temporary relation.
-- Take one consistent logical snapshot and restore into a clean pg_temp schema.
begin isolation level repeatable read;
create temporary table recovery_archive (
 source_schema name, source_table name, contents jsonb,
 primary key(source_schema,source_table)
);
do $backup$
declare t record;
begin
 for t in select schemaname,tablename from pg_tables where schemaname in ('public','private') loop
   execute format('insert into pg_temp.recovery_archive select $1,$2,coalesce(jsonb_agg(to_jsonb(r) order by to_jsonb(r)::text),''[]'') from %I.%I r',t.schemaname,t.tablename)
     using t.schemaname,t.tablename;
 end loop;
end $backup$;

do $restore$
declare t record; dest text; restored jsonb; fk record;
begin
 for t in select * from pg_temp.recovery_archive loop
   dest:=t.source_schema||'_'||t.source_table;
   execute format('create temporary table %I (like %I.%I including constraints including indexes)',dest,t.source_schema,t.source_table);
   execute format('insert into pg_temp.%1$I select * from jsonb_populate_recordset(null::pg_temp.%1$I,$1)',dest) using t.contents;
   execute format('select coalesce(jsonb_agg(to_jsonb(r) order by to_jsonb(r)::text),''[]'') from pg_temp.%I r',dest) into restored;
   if restored is distinct from t.contents then raise exception 'Restore mismatch in %',dest; end if;
 end loop;
 -- LIKE does not copy foreign keys. Rebuild and validate the app relationships.
 for fk in
   select ns.nspname||'_'||c.relname as child,nt.nspname||'_'||p.relname as parent,
     (select string_agg(quote_ident(a.attname),',' order by i) from unnest(k.conkey) with ordinality v(num,i) join pg_attribute a on a.attrelid=c.oid and a.attnum=v.num) as cols,
     (select string_agg(quote_ident(a.attname),',' order by i) from unnest(k.confkey) with ordinality v(num,i) join pg_attribute a on a.attrelid=p.oid and a.attnum=v.num) as refs
   from pg_constraint k join pg_class c on c.oid=k.conrelid join pg_namespace ns on ns.oid=c.relnamespace
   join pg_class p on p.oid=k.confrelid join pg_namespace nt on nt.oid=p.relnamespace
   where k.contype='f' and ns.nspname in ('public','private') and nt.nspname in ('public','private')
 loop
   execute format('alter table pg_temp.%I add foreign key (%s) references pg_temp.%I (%s)',fk.child,fk.cols,fk.parent,fk.refs);
 end loop;
 if not exists(select from pg_temp.public_lessons) or not exists(select from pg_temp.private_weekly_exports) then
   raise exception 'Missing lesson or weekly snapshot';
 end if;
end $restore$;
select count(*) as restored_tables,sum(jsonb_array_length(contents)) as verified_rows from pg_temp.recovery_archive;
rollback;
