-- Practice rewards keep the Phase 10 UTC window, independent of timezone changes.
-- Study days use the learner's selected local calendar. Goals freeze on first activity.
alter table public.learner_preferences add column study_timezone text;
create function public.set_study_timezone(zone_name text, only_if_unset boolean default false)
returns void language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from pg_catalog.pg_timezone_names where name=zone_name)
    or zone_name like 'posix/%' or zone_name like 'right/%' then
    raise exception 'Choose a valid time zone.' using errcode='22023';
  end if;
  update public.learner_preferences set study_timezone=zone_name
    where user_id=auth.uid() and (not only_if_unset or study_timezone is null);
end;
$$;

create table private.study_days (
 user_id uuid references auth.users on delete cascade,
 study_date date not null,
 target_minutes smallint not null check(target_minutes in (5,10,15)),
 active_ms bigint not null check(active_ms>=0),
 reached_by uuid references public.lesson_attempts on delete set null,
 primary key(user_id,study_date)
);
create table private.badges (
 code text primary key, title text not null, description text not null,
 bonus integer not null default 0 check(bonus>=0), position integer unique not null
);
insert into private.badges(code,title,description,bonus,position) values
 ('first','First steps','Finish your first path lesson.',0,1),
 ('perfect','Clear round','Finish a path lesson without a mistake.',0,2),
 ('practice','Back for more','Complete a practice session.',0,3),
 ('story','Story reader','Complete your first story.',0,4),
 ('checkpoint','Ready for more','Pass a checkpoint.',0,5),
 ('boss','Summit reached','Defeat a section boss.',0,6),
 ('alphabet','Alphabet explorer','Defeat the Alphabet section boss.',0,7),
 ('week','Seven in a row','Reach your goal seven days in a row.',10,8),
 ('words','Word collector','Encounter 100 different words in completed lessons.',0,9),
 ('advanced','Higher ground','Complete a difficulty 5 lesson.',0,10);

create table private.earned_badges (
 user_id uuid references auth.users on delete cascade,
 code text references private.badges,
 earned_at timestamptz not null default now(),
 attempt_id uuid references public.lesson_attempts on delete set null,
 bonus integer not null check(bonus>=0),
 primary key(user_id,code)
);
revoke all on private.study_days,private.badges,private.earned_badges from public,anon,authenticated;

create function private.streaks(learner uuid, today date)
returns table(current_days integer,best_days integer)
language sql stable set search_path='' as $$
 with days as (
   select study_date,study_date-(row_number() over(order by study_date))::int as series
   from private.study_days where user_id=learner and study_date<=today
     and active_ms>=target_minutes*60000
 ), runs as (
   select max(study_date) as last_day,count(*)::int as length_days from days group by series
 )
 select coalesce(max(length_days) filter(where last_day>=today-1),0),coalesce(max(length_days),0) from runs
$$;

-- An unlock and its one-time bonus are inserted together, even under concurrent requests.
create function private.evaluate_badges(learner uuid, source_attempt uuid, today date)
returns void language plpgsql set search_path='' as $$
declare
  streak integer;
  best integer;
  points integer;
begin
  select current_days,best_days into streak,best from private.streaks(learner,today);
  with done as (
    select a.lesson_id,l.lesson_kind,l.difficulty,s.slug,a.accuracy
    from public.lesson_attempts a join public.lessons l on l.id=a.lesson_id
    join public.units u on u.id=l.unit_id join public.sections s on s.id=u.section_id
    where a.user_id=learner and a.status='completed' and a.practice_mode is null
  ), awarded as (
    insert into private.earned_badges(user_id,code,attempt_id,bonus)
    select learner,b.code,source_attempt,b.bonus from private.badges b
    where case b.code
      when 'first' then exists(select from done)
      when 'perfect' then exists(select from done where accuracy=100)
      when 'practice' then exists(select from public.lesson_attempts where user_id=learner and practice_mode is not null and status='completed')
      when 'story' then exists(select from done where lesson_kind='story')
      when 'checkpoint' then exists(select from done where lesson_kind='checkpoint')
      when 'boss' then exists(select from done where lesson_kind='boss')
      when 'alphabet' then exists(select from done where lesson_kind='boss' and slug='alphabet')
      when 'week' then best>=7
      when 'words' then (select count(distinct v.vocabulary_item_id) from done d join public.lesson_vocabulary v on v.lesson_id=d.lesson_id)>=100
      when 'advanced' then exists(select from done where difficulty=5)
      else false end
    on conflict do nothing returning bonus
  ) select coalesce(sum(bonus),0)::integer into points from awarded;
  insert into public.learner_stats(user_id,total_xp,current_streak)
    values(learner,points,streak)
    on conflict(user_id) do update set current_streak=excluded.current_streak,
    total_xp=public.learner_stats.total_xp+excluded.total_xp;
end;
$$;

-- Historical events predate timezone selection and were recorded against UTC days.
with ticks as (
 select a.user_id,ev.created_at,ev.response_time_ms,a.started_at,
 lag(ev.created_at) over(partition by a.user_id order by ev.created_at,ev.id) as previous
 from public.answer_events ev join public.lesson_attempts a on a.id=ev.attempt_id
)
insert into private.study_days(user_id,study_date,target_minutes,active_ms)
select t.user_id,(t.created_at at time zone 'UTC')::date,p.daily_goal_minutes,
 sum(greatest(0,least(60000,coalesce(t.response_time_ms,0),
 floor(1000*extract(epoch from t.created_at-greatest(t.previous,t.started_at,date_trunc('day',t.created_at,'UTC'))))::bigint)))
from ticks t join public.learner_preferences p on p.user_id=t.user_id group by 1,2,3;
select private.evaluate_badges(user_id,null,(now() at time zone 'UTC')::date)
from (select distinct user_id from public.lesson_attempts) learners;

create function private.credit_study() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  learner uuid;
  started timestamptz;
  zone_name text;
  goal smallint;
  today date;
  previous timestamptz;
  credit bigint;
begin
  -- Serialize all reward decisions for this learner, including parallel practice/path tabs.
  select a.user_id,a.started_at,coalesce(p.study_timezone,'UTC'),p.daily_goal_minutes
  into strict learner,started,zone_name,goal from public.lesson_attempts a
  join public.learner_preferences p on p.user_id=a.user_id where a.id=new.attempt_id for update of p;
  today:=(new.created_at at time zone zone_name)::date;
  select max(e.created_at) into previous from public.answer_events e
   join public.lesson_attempts a on a.id=e.attempt_id
   where a.user_id=learner and e.id<>new.id and e.created_at>=started;
  credit:=greatest(0,least(60000,coalesce(new.response_time_ms,0),
    floor(1000*extract(epoch from new.created_at-greatest(previous,started,date_trunc('day',new.created_at,zone_name))))::bigint));
  insert into private.study_days(user_id,study_date,target_minutes,active_ms)
    values(learner,today,goal,credit)
    on conflict(user_id,study_date) do update set active_ms=private.study_days.active_ms+excluded.active_ms;
  update private.study_days set reached_by=new.attempt_id
    where user_id=learner and study_date=today and reached_by is null
      and active_ms>=target_minutes*60000 and active_ms-credit<target_minutes*60000;
  if found then perform private.evaluate_badges(learner,new.attempt_id,today); end if;
  return new;
end;
$$;
create trigger credit_study after insert on public.answer_events
 for each row execute function private.credit_study();

create function private.completion_badges() returns trigger
language plpgsql security definer set search_path='' as $$
declare today date;
begin
  select (now() at time zone coalesce(study_timezone,'UTC'))::date into today
  from public.learner_preferences where user_id=new.user_id;
  perform private.evaluate_badges(new.user_id,new.id,today);
  return new;
end;
$$;
create trigger completion_badges after update of status on public.lesson_attempts
 for each row when (new.status='completed' and old.status='in_progress')
 execute function private.completion_badges();

create or replace function public.study_seconds_today() returns integer
language sql stable security definer set search_path='' as $$
 select coalesce((select (d.active_ms/1000)::integer from private.study_days d
 join public.learner_preferences p using(user_id)
 where d.user_id=auth.uid() and d.study_date=(now() at time zone coalesce(p.study_timezone,'UTC'))::date),0)
$$;

create function public.reward_summary() returns jsonb
language sql stable security definer set search_path='' as $$
 with profile as (
 select p.*, (now() at time zone coalesce(p.study_timezone,'UTC'))::date as today
 from public.learner_preferences p where user_id=auth.uid()
 )
 select jsonb_build_object(
   'zone',p.study_timezone,'today',p.today,'minutes',coalesce(d.target_minutes,p.daily_goal_minutes),
   'seconds',coalesce(d.active_ms/1000,0),'goalAttempt',d.reached_by,
   'current',s.current_days,'best',s.best_days,'xp',coalesce(stats.total_xp,0),'joined',p.leaderboard_opt_in,
   'days',(select jsonb_agg(jsonb_build_object('date',p.today-i,
     'met',coalesce(h.active_ms>=h.target_minutes*60000,false)) order by i desc)
     from generate_series(0,6) i left join private.study_days h on h.user_id=p.user_id and h.study_date=p.today-i),
   'badges',(select jsonb_agg(jsonb_build_object('code',b.code,'title',b.title,'description',b.description,
      'bonus',coalesce(e.bonus,b.bonus),'earned',e.earned_at,'attempt',e.attempt_id) order by b.position)
     from private.badges b left join private.earned_badges e on e.code=b.code and e.user_id=p.user_id)
 ) from profile p cross join lateral private.streaks(p.user_id,p.today) s
 left join private.study_days d on d.user_id=p.user_id and d.study_date=p.today
 left join public.learner_stats stats on stats.user_id=p.user_id
$$;

create index weekly_attempt_xp on public.lesson_attempts(ended_at,user_id) where xp_earned>0;
create function public.weekly_leaderboard()
returns table(display_name text,xp bigint,place bigint)
language sql stable security definer set search_path='' as $$
 with events as (
   select user_id,xp_earned as points from public.lesson_attempts
    where status='completed' and xp_earned>0 and ended_at>=date_trunc('week',now(),'UTC') and ended_at<=now()
   union all
   select user_id,bonus from private.earned_badges
    where bonus>0 and earned_at>=date_trunc('week',now(),'UTC') and earned_at<=now()
 ), totals as (
   select user_id,sum(points) as score from events group by user_id
 )
 select case when strpos(l.display_name,'@')>0 then 'Learner' else l.display_name end,
   t.score,rank() over(order by t.score desc)
 from totals t join public.learner_profiles l on l.id=t.user_id
 join public.learner_preferences p on p.user_id=t.user_id
 where p.leaderboard_opt_in and l.onboarding_completed_at is not null
 and exists(select from public.learner_preferences me where me.user_id=auth.uid() and me.leaderboard_opt_in)
 order by t.score desc,1
$$;
revoke all on function private.streaks(uuid,date),private.evaluate_badges(uuid,uuid,date),
 private.credit_study(),private.completion_badges() from public,anon,authenticated;
revoke all on function public.reward_summary(),public.weekly_leaderboard(),public.set_study_timezone(text,boolean) from public,anon;
grant execute on function public.reward_summary(),public.weekly_leaderboard(),public.set_study_timezone(text,boolean) to authenticated;
