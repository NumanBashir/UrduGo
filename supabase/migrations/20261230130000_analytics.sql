-- Only aggregates leave the database. Practice answers belong to the exercise's
-- skill, even if a different lesson anchors the practice session.
create function public.learner_analytics(window_days integer default 7)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  learner uuid := auth.uid();
  zone_name text;
  today date;
  monday date := date_trunc('week',now() at time zone 'UTC')::date;
begin
  if learner is null then raise insufficient_privilege; end if;
  if window_days is null or window_days not in (7,28,84) then
    raise exception 'Invalid period' using errcode='22023';
  end if;
  select coalesce(p.study_timezone,'UTC') into strict zone_name
  from public.learner_preferences p where p.user_id=learner;
  today := (now() at time zone zone_name)::date;

  return (
    with evidence as (
      select (ev.created_at at time zone zone_name)::date as day,
        private.exercise_skill(e) as skill, ev.exercise_id, ev.is_correct,
        ev.hint_used, ev.roman_support_used, ev.response_time_ms,
        private.answer_credit(ev.is_correct,ev.hint_used,ev.roman_support_used,ev.response_time_ms) as credit
      from public.lesson_attempts a join public.answer_events ev on ev.attempt_id=a.id
      join public.exercises e on e.id=ev.exercise_id
      where a.user_id=learner and ev.created_at<=now()
        and ev.created_at>=((today-2*window_days+1)::timestamp at time zone zone_name)
    ), recent as (
      select * from evidence where day>today-window_days
    ), mistakes as (
      select skill,exercise_id,count(*) as misses from recent
      where not is_correct group by skill,exercise_id
    ), skills as (
      select k.skill, round(avg(r.credit)) as score, count(r.exercise_id) as answers,
        count(distinct r.exercise_id) as exercises, count(*) filter(where r.is_correct) as correct,
        count(*) filter(where r.hint_used) as hints, count(*) filter(where r.roman_support_used) as roman,
        count(*) filter(where r.response_time_ms>15000) as slower,
        (select round(avg(h.credit)) from evidence h where h.skill=k.skill and h.day<=today-window_days) as previous,
        (select count(*) from evidence h where h.skill=k.skill and h.day<=today-window_days) as prior_count,
        coalesce((select jsonb_agg(m order by m.misses desc,m.label) from (
          select coalesce(e.prompt_english,e.prompt_roman_urdu,e.prompt_urdu,e.slug) as label,x.misses
          from mistakes x join public.exercises e on e.id=x.exercise_id
          where x.skill=k.skill and e.status='published'
          order by x.misses desc,e.id limit 3
        ) m),'[]') as mistakes
      from unnest(enum_range(null::public.skill_area)) k(skill)
      left join recent r on r.skill=k.skill group by k.skill
    ), daily as (
      select today-i as day, count(r.exercise_id) as answers, count(*) filter(where r.is_correct) as correct,
        coalesce(d.active_ms/1000,0) as seconds,d.target_minutes as target
      from generate_series(0,window_days-1) i
      left join recent r on r.day=today-i
      left join private.study_days d on d.user_id=learner and d.study_date=today-i
      group by i,d.active_ms,d.target_minutes
    ), rewards as (
      select ended_at as stamp,xp_earned as points from public.lesson_attempts
        where user_id=learner and status='completed' and xp_earned>0 and ended_at<=now()
      union all
      select earned_at,bonus from private.earned_badges where user_id=learner and bonus>0 and earned_at<=now()
    ), weekly as (
      select monday-7*i as start_day,coalesce(sum(r.points),0) as xp
      from generate_series(0,11) i left join rewards r
        on date_trunc('week',r.stamp at time zone 'UTC')::date=monday-7*i group by i
    ), items as (
      select distinct on (p.item_key) p.item_key,p.mastery,p.exercise_id
      from private.review_pool(now()) p where p.category='vocabulary'
      order by p.item_key,p.exercise_id
    ), words as (
      select i.mastery,e.id,coalesce(e.prompt_urdu,e.prompt_roman_urdu,e.prompt_english,e.slug) as label,
        e.prompt_roman_urdu as roman
      from items i join public.exercises e on e.id=i.exercise_id
    ), sections as (
      select t.id as track_id,t.title as track,t.sort_order as track_order,
        s.id,s.title,s.sort_order,count(p.lesson_id) as done,count(*) as total
      from public.tracks t join public.sections s on s.track_id=t.id
      join public.units u on u.section_id=s.id join public.lessons l on l.unit_id=u.id
      left join public.lesson_progress p on p.lesson_id=l.id and p.user_id=learner
      where t.status='published' and s.status='published' and u.status='published' and l.status='published'
      group by t.id,s.id
    )
    select jsonb_build_object(
      'zone',zone_name,
      'skills',(select jsonb_agg(k order by k.skill) from skills k),
      'daily',(select jsonb_agg(d order by d.day desc) from daily d),
      'weekly',(select jsonb_agg(w order by w.start_day desc) from weekly w),
      'words',coalesce((select jsonb_agg(v order by v.mastery,v.id) from words v),'[]'),
      'sections',coalesce((select jsonb_agg(s order by s.track_order,s.sort_order) from sections s),'[]'))
  );
end;
$$;

-- Cohort by start date. Aggregate attempts separately from questions so a
-- longer lesson never counts as multiple completions or durations.
create function public.admin_analytics(window_days integer default 28)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if not private.is_admin() then
    raise exception 'Admin access required' using errcode='42501';
  end if;
  if window_days is null or window_days not in (0,7,28,84) then
    raise exception 'Invalid period' using errcode='22023';
  end if;
  return (
    with cohort as (
      select a.* from public.lesson_attempts a
      where a.practice_mode is null and a.started_at<=now()
        and (window_days=0 or a.started_at>=(((now() at time zone 'UTC')::date-window_days+1)::timestamp at time zone 'UTC'))
    ), sessions as (
      select lesson_id,count(*) as starts,count(*) filter(where status='completed') as completed,
        count(*) filter(where status='in_progress') as ongoing,
        count(*) filter(where lives_remaining=0) as exhausted,sum(lives_lost) as lives,
        count(elapsed_seconds) filter(where status in ('completed','failed')) as timed,
        coalesce(sum(elapsed_seconds) filter(where status in ('completed','failed')),0) as seconds
      from cohort group by lesson_id
    ), questions as (
      select a.lesson_id,e.id,coalesce(e.prompt_english,e.prompt_roman_urdu,e.prompt_urdu,e.slug) as label,
        count(*) as answers,count(*) filter(where not ev.is_correct) as errors,
        count(*) filter(where ev.hint_used) as hints,count(*) filter(where ev.roman_support_used) as roman
      from cohort a join public.answer_events ev on ev.attempt_id=a.id
      join public.exercises e on e.id=ev.exercise_id group by a.lesson_id,e.id
    ), reports as (
      select a.lesson_id,count(*) as total from cohort a join public.attempt_questions q on q.attempt_id=a.id
      join public.content_reports r on r.attempt_question_id=q.id group by a.lesson_id
    ), results as (
      select s.*,l.lesson_kind as kind,l.title,t.title as track,t.id as track_id,
        coalesce(r.total,0) as reports,
        coalesce((select jsonb_agg(q order by q.errors desc,q.id) from questions q where q.lesson_id=s.lesson_id),'[]') as questions
      from sessions s join public.lessons l on l.id=s.lesson_id
      join public.units u on u.id=l.unit_id join public.sections se on se.id=u.section_id
      join public.tracks t on t.id=se.track_id left join reports r on r.lesson_id=s.lesson_id
    )
    select coalesce(jsonb_agg(x order by x.exhausted desc,x.starts desc,x.title),'[]') from results x
  );
end;
$$;
revoke all on function public.learner_analytics(integer),public.admin_analytics(integer) from public,anon;
grant execute on function public.learner_analytics(integer),public.admin_analytics(integer) to authenticated;
