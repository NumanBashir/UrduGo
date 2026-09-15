begin;
create extension if not exists pgtap with schema extensions;
select no_plan();

select is(private.normalize_answer('  كِتاب۔  '), 'کتاب', 'Arabic kaf, optional vowel marks, spaces and Urdu punctuation normalize');
select is(private.normalize_answer('KITAAB!'), 'kitaab', 'Roman case and punctuation normalize');
select is(private.normalize_answer(E'یہ\t  کتاب ہے۔'), 'یہ کتاب ہے', 'repeated whitespace normalizes');
select isnt(private.normalize_answer('کتاب'), private.normalize_answer('پانی'), 'different Urdu words remain different');

insert into auth.users(id,email,raw_user_meta_data) values
('00000000-0000-4000-8000-000000000801','engine@urdugo.test','{}'),
('00000000-0000-4000-8000-000000000802','engine-other@urdugo.test','{}');
update public.learner_profiles set age_confirmed_13_plus=true,onboarding_completed_at=now()
where id='00000000-0000-4000-8000-000000000801';
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000801',true);
select set_config('request.jwt.claim.role','authenticated',true);

-- Keep authored ordering stable except for the deliberately hardest last item.
update public.exercises set difficulty=1 where lesson_id='40000000-0000-4000-8000-000000000001';
update public.exercises set difficulty=5 where id='60000000-0000-4000-8000-000000000002';
update public.answer_options set urdu_text='کتاب',roman_urdu='kitaab',english_text='Book'
where exercise_id='60000000-0000-4000-8000-000000000001' and is_correct;
insert into public.exercise_accepted_answers values ('60000000-0000-4000-8000-000000000001','کتب');

create function pg_temp.run_engine_checks() returns setof text language plpgsql as $$
declare kind public.exercise_type; a uuid; q uuid; answer jsonb; bad jsonb; result jsonb; choice_id uuid;
begin
  foreach kind in array enum_range(null::public.exercise_type) loop
    update public.lesson_attempts set status='abandoned',ended_at=now(),elapsed_seconds=0
      where user_id=auth.uid() and status='in_progress';
    update public.exercises set exercise_type=kind,config=jsonb_build_object(
      'promptMode','text','pairCount',2,'tokens',jsonb_build_array('کتاب','یہ'),
      'sentenceTemplate','یہ ___ ہے۔','audioMode','both','answerMode','text',
      'direction','letter_to_sound','inputMode','urdu','passageUrdu','یہ کتاب ہے۔','hint','Try the word for book.')
    where id='60000000-0000-4000-8000-000000000001';
    delete from public.exercise_pairs where exercise_id='60000000-0000-4000-8000-000000000001';
    if kind in ('match_urdu_english','match_urdu_roman') then
      insert into public.exercise_pairs(exercise_id,left_text,right_text,sort_order) values
      ('60000000-0000-4000-8000-000000000001','کتاب','Book',0),
      ('60000000-0000-4000-8000-000000000001','پانی','Water',1);
      select jsonb_build_object('pairs',jsonb_object_agg(id::text,right_key::text)) into answer
        from public.exercise_pairs where exercise_id='60000000-0000-4000-8000-000000000001';
      bad := '{"pairs":{}}';
    elsif kind in ('type_short_answer','arrange_sentence') then
      answer := '{"text":"  کتاب۔ "}'; bad := '{"text":"پانی"}';
    else
      select id into choice_id from public.answer_options where exercise_id='60000000-0000-4000-8000-000000000001' and is_correct limit 1;
      answer := jsonb_build_object('optionId',choice_id);
      select id into choice_id from public.answer_options where exercise_id='60000000-0000-4000-8000-000000000001' and not is_correct limit 1;
      bad := jsonb_build_object('optionId',choice_id);
    end if;
    a := public.start_lesson_attempt('40000000-0000-4000-8000-000000000001');
    q := (public.get_lesson_attempt_snapshot(a)#>>'{currentQuestion,questionId}')::uuid;
    result := public.submit_exercise_answer(a,q,answer,500,true,true);
    return next ok((result->>'correct')::boolean,kind || ': correct answer is server graded');
    return next ok((public.get_lesson_attempt_snapshot(a)#>>'{currentQuestion,isChallenge}')::boolean,kind || ': hardest original question is final challenge');
    return next throws_ok(format('select public.submit_exercise_answer(%L,%L,%L)',a,q,answer),'22023','This question was already answered. Refresh to continue.',kind || ': stale submission cannot grade next question');
    update public.lesson_attempts set status='abandoned',ended_at=now(),elapsed_seconds=0 where id=a;
    a := public.start_lesson_attempt('40000000-0000-4000-8000-000000000001');
    q := (public.get_lesson_attempt_snapshot(a)#>>'{currentQuestion,questionId}')::uuid;
    result := public.submit_exercise_answer(a,q,bad,500,false,false);
    return next is((result->>'livesRemaining')::integer,2,kind || ': mistake removes one life');
    return next is((select count(*) from public.attempt_questions where attempt_id=a and occurrence=2),1::bigint,kind || ': mistake is requeued');
    return next ok(public.get_lesson_attempt_snapshot(a)->'lastFeedback' <> 'null'::jsonb,kind || ': feedback exists for non-choice as well as choice answers');
  end loop;
end;
$$;
select * from pg_temp.run_engine_checks();

update public.exercises set exercise_type='type_short_answer',config='{"inputMode":"urdu"}'
where id='60000000-0000-4000-8000-000000000001';
create function pg_temp.check_support_and_alternatives() returns setof text language plpgsql as $$
declare a uuid; q uuid; i integer; s jsonb;
begin
  for i in 1..3 loop
    update public.lesson_attempts set status='abandoned',ended_at=now(),elapsed_seconds=0 where user_id=auth.uid() and status='in_progress';
    a := public.start_lesson_attempt('40000000-0000-4000-8000-000000000001');
    s := public.get_lesson_attempt_snapshot(a); q := (s#>>'{currentQuestion,questionId}')::uuid;
    return next ok(s#>'{currentQuestion,options}'='null'::jsonb,'typed-answer keys are absent from snapshot');
    return next throws_ok(format('select public.submit_exercise_answer(%L,%L,%L)',a,q,'{"text":" ۔ "}'),'22023','Enter a valid answer','punctuation-only input is rejected');
    return next ok((public.submit_exercise_answer(a,q,'{"text":"کتب"}',300,false,false)->>'correct')::boolean,'configured accepted alternative is graded correctly');
  end loop;
  update public.lesson_attempts set status='abandoned',ended_at=now(),elapsed_seconds=0 where id=a;
  a := public.start_lesson_attempt('40000000-0000-4000-8000-000000000001');
  s := public.get_lesson_attempt_snapshot(a); q := (s#>>'{currentQuestion,questionId}')::uuid;
  return next ok(not (s#>>'{currentQuestion,romanSupportAllowed}')::boolean,'three unassisted successes reduce Roman support');
  return next ok(not (public.submit_exercise_answer(a,q,'{"text":"Book"}',300,false,false)->>'correct')::boolean,'English translation is not accepted for Urdu input mode');
  return next ok(exists(select 1 from public.answer_events ev join public.lesson_attempts la on la.id=ev.attempt_id where ev.hint_used and ev.roman_support_used and la.user_id=auth.uid()),'hint and Roman-support usage are recorded');
end;
$$;
select * from pg_temp.check_support_and_alternatives();

create temporary table engine_state as select id as attempt_id,
  (select id from public.attempt_questions q where q.attempt_id=a.id order by queue_position limit 1) as question_id
from public.lesson_attempts a where user_id=auth.uid() and status='in_progress';
grant select on engine_state to authenticated;
set local role authenticated;
select lives_ok($$insert into public.content_reports(user_id,attempt_question_id,reason,details)
select auth.uid(),question_id,'translation','Please review the translation.' from engine_state$$,'learner can report encountered content');
select is_empty($$select id from public.answer_options$$,'learner cannot enumerate typed answer keys');
select throws_ok($$select * from public.exercise_accepted_answers$$,'42501',null,'accepted alternatives are server-only');
select throws_ok($$select * from public.exercise_pairs$$,'42501',null,'matching keys are server-only');
reset role;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000802',true);
set local role authenticated;
select is_empty($$select id from public.content_reports$$,'reports are isolated between learners');
select throws_ok($$insert into public.content_reports(user_id,attempt_question_id,reason,details)
select auth.uid(),question_id,'other','Not my question' from engine_state$$,'42501',null,'cannot report another learner question');
reset role;
select * from finish();
rollback;
