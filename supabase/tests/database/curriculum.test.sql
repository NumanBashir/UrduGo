begin;

create extension if not exists pgtap with schema extensions;

select plan(19);

insert into public.tracks (id, slug, title, sort_order)
values (
  '91000000-0000-4000-8000-000000000001',
  'curriculum-test-track',
  'Curriculum Test Track',
  90
);

insert into public.sections (id, track_id, slug, title, sort_order)
values (
  '92000000-0000-4000-8000-000000000001',
  '91000000-0000-4000-8000-000000000001',
  'curriculum-test-section',
  'Curriculum Test Section',
  0
);

insert into public.units (id, section_id, slug, title, sort_order)
values (
  '93000000-0000-4000-8000-000000000001',
  '92000000-0000-4000-8000-000000000001',
  'curriculum-test-unit',
  'Curriculum Test Unit',
  0
);

insert into public.lessons (id, unit_id, slug, title, sort_order)
values (
  '94000000-0000-4000-8000-000000000001',
  '93000000-0000-4000-8000-000000000001',
  'curriculum-test-lesson',
  'Curriculum Test Lesson',
  0
);

select is(
  (
    select count(*)
    from pg_enum
    join pg_type on pg_type.oid = pg_enum.enumtypid
    where pg_type.typname = 'exercise_type'
  ),
  10::bigint,
  'the model includes all ten agreed exercise types'
);

select is(
  (
    select count(*)
    from pg_enum
    join pg_type on pg_type.oid = pg_enum.enumtypid
    where pg_type.typname = 'skill_area'
  ),
  5::bigint,
  'the model includes all five learner skill areas'
);

select is(
  (
    select count(*)
    from (
      values
        ('choose_image'::public.exercise_type, '{"promptMode":"text"}'::jsonb),
        ('match_urdu_english', '{"pairCount":2}'),
        ('match_urdu_roman', '{"pairCount":2}'),
        ('arrange_sentence', '{"tokens":["علی","آیا"]}'),
        ('select_missing_word', '{"sentenceTemplate":"یہ ___ ہے"}'),
        ('listen_choose', '{"audioMode":"both"}'),
        ('hear_word_select_meaning', '{"answerMode":"text"}'),
        ('identify_letter_sound', '{"direction":"sound_to_letter"}'),
        ('type_short_answer', '{"inputMode":"urdu"}'),
        ('passage_comprehension', '{"passageUrdu":"علی آیا۔"}')
    ) as fixture(exercise_type, config)
    where private.exercise_config_is_valid(fixture.exercise_type, fixture.config)
  ),
  10::bigint,
  'each exercise type accepts its required configuration'
);

select is(
  private.exercise_config_is_valid(
    'select_missing_word',
    '{"sentenceTemplate":"No blank marker"}'::jsonb
  ),
  false,
  'type-specific exercise configuration rejects missing required structure'
);

select lives_ok(
  $$
    insert into public.media_assets (
      id, slug, asset_type, storage_bucket, storage_path, mime_type,
      byte_size, width_px, height_px, alt_text
    )
    values (
      '50000000-0000-4000-8000-000000000001',
      'mango-image',
      'image',
      'public-media',
      'curriculum/mango.webp',
      'image/webp',
      2048,
      800,
      800,
      'A ripe mango'
    )
  $$,
  'an accessible image media record is valid'
);

select throws_ok(
  $$
    insert into public.media_assets (
      slug, asset_type, storage_bucket, storage_path, mime_type,
      byte_size, duration_ms
    )
    values (
      'audio-without-transcript',
      'audio_normal',
      'public-media',
      'curriculum/missing-transcript.mp3',
      'audio/mpeg',
      4096,
      1200
    )
  $$,
  '23514',
  null,
  'audio media requires an accessible transcript'
);

insert into public.media_assets (
  id, slug, asset_type, storage_bucket, storage_path, mime_type,
  byte_size, duration_ms, transcript
)
values
  (
    '50000000-0000-4000-8000-000000000002',
    'mango-normal',
    'audio_normal',
    'public-media',
    'curriculum/mango-normal.mp3',
    'audio/mpeg',
    4096,
    1200,
    'آم'
  ),
  (
    '50000000-0000-4000-8000-000000000003',
    'mango-slow',
    'audio_slow',
    'public-media',
    'curriculum/mango-slow.mp3',
    'audio/mpeg',
    5120,
    2200,
    'آم'
  );

insert into public.vocabulary_items (
  id, slug, urdu_text, preferred_roman_urdu, english_meaning,
  part_of_speech, image_asset_id, normal_audio_asset_id, slow_audio_asset_id
)
values (
  '95100000-0000-4000-8000-000000000001',
  'test-aam',
  'آم',
  'aam',
  'mango',
  'noun',
  '50000000-0000-4000-8000-000000000001',
  '50000000-0000-4000-8000-000000000002',
  '50000000-0000-4000-8000-000000000003'
);

insert into public.vocabulary_alternatives (
  vocabulary_item_id, alternative_kind, value
)
values (
  '95100000-0000-4000-8000-000000000001',
  'roman_urdu',
  'am'
);

insert into public.tags (id, slug, label)
values (
  '52000000-0000-4000-8000-000000000001',
  'fruit',
  'Fruit'
);

insert into public.vocabulary_tags (vocabulary_item_id, tag_id)
values (
  '95100000-0000-4000-8000-000000000001',
  '52000000-0000-4000-8000-000000000001'
);

insert into public.lesson_vocabulary (
  lesson_id, vocabulary_item_id, is_new, sort_order
)
values (
  '94000000-0000-4000-8000-000000000001',
  '95100000-0000-4000-8000-000000000001',
  true,
  0
);

select ok(
  exists (
    select 1
    from public.lesson_vocabulary
    join public.vocabulary_alternatives using (vocabulary_item_id)
    join public.vocabulary_tags using (vocabulary_item_id)
    where lesson_id = '94000000-0000-4000-8000-000000000001'
      and value = 'am'
  ),
  'vocabulary alternatives, tags, and lesson associations are representable'
);

insert into public.letters (
  id, slug, character, urdu_name, roman_name, joining_behavior
)
values (
  '95300000-0000-4000-8000-000000000001',
  'test-ttay',
  'ٹ',
  'ٹے',
  'ttay',
  'non_joining'
);

insert into public.letter_sounds (
  letter_id, label, romanization, normal_audio_asset_id,
  slow_audio_asset_id, sort_order
)
values (
  '95300000-0000-4000-8000-000000000001',
  'long aa',
  'aa',
  '50000000-0000-4000-8000-000000000002',
  '50000000-0000-4000-8000-000000000003',
  0
);

insert into public.letter_examples (letter_id, vocabulary_item_id, sort_order)
values (
  '95300000-0000-4000-8000-000000000001',
  '95100000-0000-4000-8000-000000000001',
  0
);

insert into public.grammar_concepts (
  id, slug, name, short_explanation
)
values (
  '54000000-0000-4000-8000-000000000001',
  'basic-word-order',
  'Basic word order',
  'Urdu commonly places the verb at the end of a simple sentence.'
);

insert into public.grammar_examples (
  grammar_concept_id, urdu_text, roman_urdu, english_text, sort_order
)
values (
  '54000000-0000-4000-8000-000000000001',
  'علی آم کھاتا ہے۔',
  'Ali aam khata hai.',
  'Ali eats mango.',
  0
);

insert into public.lesson_grammar_concepts (
  lesson_id, grammar_concept_id, is_new, sort_order
)
values (
  '94000000-0000-4000-8000-000000000001',
  '54000000-0000-4000-8000-000000000001',
  true,
  0
);

select ok(
  exists (
    select 1
    from public.letter_examples
    join public.letter_sounds using (letter_id)
    where vocabulary_item_id = '95100000-0000-4000-8000-000000000001'
  )
  and exists (
    select 1
    from public.lesson_grammar_concepts
    join public.grammar_examples using (grammar_concept_id)
    where lesson_id = '94000000-0000-4000-8000-000000000001'
  ),
  'letters, sounds, examples, and grammar associations are representable'
);

update public.lessons
set
  lesson_kind = 'story',
  objective = 'Read and understand a short mango story.'
where id = '94000000-0000-4000-8000-000000000001';

insert into public.lesson_skills (lesson_id, skill_area, weight, is_primary)
values (
  '94000000-0000-4000-8000-000000000001',
  'comprehension',
  100,
  true
);

insert into public.exercises (
  id, lesson_id, slug, exercise_type, prompt_urdu, prompt_english,
  sort_order, config
)
values (
  '55000000-0000-4000-8000-000000000001',
  '94000000-0000-4000-8000-000000000001',
  'mango-story-question',
  'passage_comprehension',
  'علی نے آم دیکھا۔',
  'What did Ali see?',
  0,
  '{"passageUrdu":"علی نے آم دیکھا۔"}'
);

insert into public.answer_options (
  exercise_id, urdu_text, english_text, is_correct, sort_order
)
values
  (
    '55000000-0000-4000-8000-000000000001',
    'آم',
    'A mango',
    true,
    0
  ),
  (
    '55000000-0000-4000-8000-000000000001',
    'گھر',
    'A house',
    false,
    1
  );

insert into public.stories (
  id, slug, section_id, lesson_id, title, difficulty
)
values (
  '56000000-0000-4000-8000-000000000001',
  'mango-story',
  '92000000-0000-4000-8000-000000000001',
  '94000000-0000-4000-8000-000000000001',
  'The Mango',
  1
);

insert into public.story_segments (
  id, story_id, urdu_text, roman_urdu, english_text,
  normal_audio_asset_id, slow_audio_asset_id, sort_order
)
values (
  '57000000-0000-4000-8000-000000000001',
  '56000000-0000-4000-8000-000000000001',
  'علی نے آم دیکھا۔',
  'Ali ne aam dekha.',
  'Ali saw a mango.',
  '50000000-0000-4000-8000-000000000002',
  '50000000-0000-4000-8000-000000000003',
  0
);

insert into public.story_questions (
  story_id, exercise_id, story_segment_id, sort_order
)
values (
  '56000000-0000-4000-8000-000000000001',
  '55000000-0000-4000-8000-000000000001',
  '57000000-0000-4000-8000-000000000001',
  0
);

insert into public.lessons (
  id, unit_id, slug, title, objective, lesson_kind, sort_order
)
values (
  '94000000-0000-4000-8000-000000000002',
  '93000000-0000-4000-8000-000000000001',
  'alphabet-checkpoint',
  'Alphabet Checkpoint',
  'Check early reading.',
  'checkpoint',
  1
);

insert into public.exercises (
  id, lesson_id, slug, exercise_type, prompt_english, sort_order, config
)
values (
  '55000000-0000-4000-8000-000000000002',
  '94000000-0000-4000-8000-000000000002',
  'checkpoint-typed-answer',
  'type_short_answer',
  'Type Alif.',
  0,
  '{"inputMode":"urdu"}'
);

insert into public.answer_options (
  exercise_id, urdu_text, is_correct, sort_order
)
values (
  '55000000-0000-4000-8000-000000000002',
  'ا',
  true,
  0
);

insert into public.assessments (
  id, slug, section_id, lesson_id, assessment_kind, title,
  passing_percentage, max_lives
)
values (
  '58000000-0000-4000-8000-000000000001',
  'test-alphabet-checkpoint',
  '92000000-0000-4000-8000-000000000001',
  '94000000-0000-4000-8000-000000000002',
  'checkpoint',
  'Alphabet Checkpoint',
  70,
  3
);

insert into public.assessment_coverage (
  assessment_id, skill_area, minimum_questions, weight
)
values (
  '58000000-0000-4000-8000-000000000001',
  'reading',
  1,
  100
);

insert into public.assessment_exercises (
  assessment_id, exercise_id, sort_order
)
values (
  '58000000-0000-4000-8000-000000000001',
  '55000000-0000-4000-8000-000000000002',
  0
);

select lives_ok(
  $$ set constraints all immediate $$,
  'a complete exercise, story, and checkpoint satisfy deferred integrity gates'
);

set constraints all deferred;

select ok(
  exists (
    select 1 from public.stories
    where id = '56000000-0000-4000-8000-000000000001'
  )
  and exists (
    select 1 from public.assessments
    where id = '58000000-0000-4000-8000-000000000001'
  ),
  'stories and checkpoint definitions share reusable exercise records'
);

select throws_ok(
  $$
    do $test$
    begin
      insert into public.exercises (
        lesson_id, slug, exercise_type, prompt_english, sort_order, config
      )
      values (
        '94000000-0000-4000-8000-000000000002',
        'missing-correct-answer',
        'type_short_answer',
        'Type the answer.',
        1,
        '{"inputMode":"urdu"}'
      );

      set constraints all immediate;
    end;
    $test$
  $$,
  '23514',
  null,
  'an exercise without a correct answer is rejected'
);

select throws_ok(
  $$
    do $test$
    begin
      insert into public.lessons (
        id, unit_id, slug, title, objective, lesson_kind, sort_order
      )
      values (
        '94000000-0000-4000-8000-000000000003',
        '93000000-0000-4000-8000-000000000001',
        'mismatched-assessment',
        'Mismatched Assessment',
        'Prove hierarchy validation.',
        'standard',
        2
      );

      insert into public.assessments (
        slug, section_id, lesson_id, assessment_kind, title,
        passing_percentage
      )
      values (
        'mismatched-assessment',
        '92000000-0000-4000-8000-000000000001',
        '94000000-0000-4000-8000-000000000003',
        'boss',
        'Mismatched Assessment',
        80
      );

      set constraints all immediate;
    end;
    $test$
  $$,
  '23514',
  null,
  'assessment kind must match its lesson and section hierarchy'
);

insert into public.content_versions (
  entity_type, entity_id, version_number, snapshot, change_summary
)
values (
  'exercise',
  '59000000-0000-4000-8000-000000000001',
  1,
  '{"prompt":"Historical content that no longer exists"}',
  'Initial snapshot'
);

select ok(
  exists (
    select 1 from public.content_versions
    where entity_id = '59000000-0000-4000-8000-000000000001'
  ),
  'content versions remain independent from live content and learner progress'
);

select throws_ok(
  $$
    do $test$
    begin
      update public.lessons
      set status = 'published', published_at = timezone('utc', now())
      where id = '94000000-0000-4000-8000-000000000001';

      set constraints all immediate;
    end;
    $test$
  $$,
  '23514',
  null,
  'published content cannot sit beneath a draft hierarchy'
);

update public.tracks
set status = 'published', published_at = timezone('utc', now())
where id = '91000000-0000-4000-8000-000000000001';

update public.sections
set status = 'published', published_at = timezone('utc', now())
where id = '92000000-0000-4000-8000-000000000001';

update public.units
set status = 'published', published_at = timezone('utc', now())
where id = '93000000-0000-4000-8000-000000000001';

update public.lessons
set status = 'published', published_at = timezone('utc', now())
where id = '94000000-0000-4000-8000-000000000001';

update public.exercises
set status = 'published', published_at = timezone('utc', now())
where id = '55000000-0000-4000-8000-000000000001';

update public.stories
set status = 'published', published_at = timezone('utc', now())
where id = '56000000-0000-4000-8000-000000000001';

set constraints all immediate;
set constraints all deferred;

select throws_ok(
  $$
    do $test$
    begin
      update public.lesson_skills
      set weight = 50
      where lesson_id = '94000000-0000-4000-8000-000000000001';

      set constraints all immediate;
    end;
    $test$
  $$,
  '23514',
  null,
  'published lesson skill weights must total 100'
);

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
select set_config('request.jwt.claim.role', 'anon', true);

select isnt_empty(
  $$
    select id from public.stories
    where id = '56000000-0000-4000-8000-000000000001'
  $$,
  'anonymous learners can read published stories'
);

select is_empty(
  $$
    select id from public.assessments
    where id = '58000000-0000-4000-8000-000000000001'
  $$,
  'anonymous learners cannot read draft assessments'
);

select throws_ok(
  $$ select is_correct from public.answer_options limit 1 $$,
  '42501',
  null,
  'browser roles cannot read answer keys directly'
);

reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000101', true);
select set_config('request.jwt.claim.role', 'authenticated', true);
set local role authenticated;

select throws_ok(
  $$
    insert into public.exercises (
      lesson_id, slug, exercise_type, prompt_english, sort_order, config
    )
    values (
      '94000000-0000-4000-8000-000000000002',
      'learner-authored-exercise',
      'type_short_answer',
      'A learner must not create this.',
      2,
      '{"inputMode":"urdu"}'
    )
  $$,
  '42501',
  null,
  'normal learners cannot create curriculum records'
);

select * from finish();
rollback;
