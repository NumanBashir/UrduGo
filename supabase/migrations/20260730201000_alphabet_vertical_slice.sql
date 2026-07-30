-- Phase 7's deliberately small, published curriculum slice. The fixed IDs make
-- local resets, browser tests, and hosted environments deterministic.

insert into public.tracks (
  id, slug, title, urdu_title, description, status, sort_order, published_at
)
values (
  '10000000-0000-4000-8000-000000000001',
  'urdu-foundations',
  'Urdu Foundations',
  'اردو کی بنیاد',
  'Start reading familiar Urdu letters and words from your first lesson.',
  'published',
  0,
  timezone('utc', now())
)
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  status = excluded.status,
  sort_order = excluded.sort_order,
  published_at = excluded.published_at;

insert into public.sections (
  id, track_id, slug, title, urdu_title, description, status, sort_order, published_at
)
values
  (
    '20000000-0000-4000-8000-000000000001',
    '10000000-0000-4000-8000-000000000001',
    'alphabet',
    'Alphabet',
    'حروفِ تہجی',
    'Meet your first Urdu letters, read small words, and finish an alphabet boss.',
    'published',
    0,
    timezone('utc', now())
  ),
  (
    '20000000-0000-4000-8000-000000000002',
    '10000000-0000-4000-8000-000000000001',
    'joining-letters',
    'Joining Letters',
    'حروف ملانا',
    'A short preview that unlocks after the Alphabet boss.',
    'published',
    1,
    timezone('utc', now())
  )
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  status = excluded.status,
  sort_order = excluded.sort_order,
  published_at = excluded.published_at;

insert into public.units (
  id, section_id, slug, title, urdu_title, description, status, sort_order, published_at
)
values
  (
    '30000000-0000-4000-8000-000000000001',
    '20000000-0000-4000-8000-000000000001',
    'first-letters',
    'First Letters',
    'پہلے حروف',
    'Learn Alif, Bay, and Pay through short recognition activities.',
    'published',
    0,
    timezone('utc', now())
  ),
  (
    '30000000-0000-4000-8000-000000000002',
    '20000000-0000-4000-8000-000000000002',
    'joining-preview',
    'Joining Preview',
    'ملانے کی جھلک',
    'See what comes after your first alphabet victory.',
    'published',
    0,
    timezone('utc', now())
  )
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  status = excluded.status,
  sort_order = excluded.sort_order,
  published_at = excluded.published_at;

insert into public.lessons (
  id,
  unit_id,
  slug,
  title,
  urdu_title,
  description,
  status,
  sort_order,
  estimated_minutes,
  xp_reward,
  lesson_kind,
  difficulty,
  objective,
  published_at
)
values
  (
    '40000000-0000-4000-8000-000000000001',
    '30000000-0000-4000-8000-000000000001',
    'alif-introduction',
    'Meet Alif',
    'الف سے تعارف',
    'Recognize Alif and Bay by their shapes and sounds.',
    'published',
    0,
    3,
    10,
    'standard',
    1,
    'Recognize Alif and the b sound in a short choice activity.',
    timezone('utc', now())
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    '30000000-0000-4000-8000-000000000001',
    'first-words',
    'First Words',
    'پہلے الفاظ',
    'Connect two familiar Urdu words with their English meanings.',
    'published',
    1,
    3,
    10,
    'standard',
    1,
    'Match آم and پانی to their English meanings.',
    timezone('utc', now())
  ),
  (
    '40000000-0000-4000-8000-000000000003',
    '30000000-0000-4000-8000-000000000001',
    'script-partners',
    'Script Partners',
    'رومن ساتھی',
    'Use beginner Roman Urdu support while learning the script.',
    'published',
    2,
    3,
    10,
    'standard',
    1,
    'Match Urdu script to its beginner Roman Urdu support.',
    timezone('utc', now())
  ),
  (
    '40000000-0000-4000-8000-000000000004',
    '30000000-0000-4000-8000-000000000001',
    'mango-at-home',
    'A Mango at Home',
    'گھر میں آم',
    'Read a tiny story and answer one comprehension question.',
    'published',
    3,
    4,
    15,
    'story',
    1,
    'Understand who brought a mango home.',
    timezone('utc', now())
  ),
  (
    '40000000-0000-4000-8000-000000000005',
    '30000000-0000-4000-8000-000000000001',
    'alphabet-checkpoint',
    'Alphabet Checkpoint',
    'حروف پڑاؤ',
    'Check your first letter and word skills without punishment.',
    'published',
    4,
    4,
    20,
    'checkpoint',
    1,
    'Check Alif recognition and the meaning of پانی.',
    timezone('utc', now())
  ),
  (
    '40000000-0000-4000-8000-000000000006',
    '30000000-0000-4000-8000-000000000001',
    'alphabet-boss',
    'Alphabet Boss',
    'حروف چیلنج',
    'Complete a mixed three-question challenge to unlock the next section.',
    'published',
    5,
    5,
    25,
    'boss',
    2,
    'Prove your letter, word, and story comprehension without Roman hints.',
    timezone('utc', now())
  ),
  (
    '40000000-0000-4000-8000-000000000007',
    '30000000-0000-4000-8000-000000000002',
    'joining-preview',
    'Joining Preview',
    'ملانے کی جھلک',
    'Preview the Pay letter after completing the Alphabet boss.',
    'published',
    0,
    3,
    10,
    'standard',
    2,
    'Recognize Pay as the first step toward joining Urdu letters.',
    timezone('utc', now())
  )
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  status = excluded.status,
  sort_order = excluded.sort_order,
  estimated_minutes = excluded.estimated_minutes,
  xp_reward = excluded.xp_reward,
  lesson_kind = excluded.lesson_kind,
  difficulty = excluded.difficulty,
  objective = excluded.objective,
  published_at = excluded.published_at;

insert into public.lesson_skills (lesson_id, skill_area, weight, is_primary)
values
  ('40000000-0000-4000-8000-000000000001', 'reading', 60, true),
  ('40000000-0000-4000-8000-000000000001', 'listening', 40, false),
  ('40000000-0000-4000-8000-000000000002', 'vocabulary', 60, true),
  ('40000000-0000-4000-8000-000000000002', 'reading', 40, false),
  ('40000000-0000-4000-8000-000000000003', 'reading', 70, true),
  ('40000000-0000-4000-8000-000000000003', 'vocabulary', 30, false),
  ('40000000-0000-4000-8000-000000000004', 'comprehension', 70, true),
  ('40000000-0000-4000-8000-000000000004', 'reading', 30, false),
  ('40000000-0000-4000-8000-000000000005', 'reading', 50, true),
  ('40000000-0000-4000-8000-000000000005', 'vocabulary', 50, false),
  ('40000000-0000-4000-8000-000000000006', 'comprehension', 40, true),
  ('40000000-0000-4000-8000-000000000006', 'reading', 30, false),
  ('40000000-0000-4000-8000-000000000006', 'vocabulary', 30, false),
  ('40000000-0000-4000-8000-000000000007', 'reading', 100, true)
on conflict (lesson_id, skill_area) do update set
  weight = excluded.weight,
  is_primary = excluded.is_primary;

insert into public.letters (
  id,
  slug,
  character,
  urdu_name,
  roman_name,
  joining_behavior,
  isolated_form,
  difficulty,
  status,
  published_at
)
values
  (
    '50000000-0000-4000-8000-000000000001',
    'alif',
    'ا',
    'الف',
    'Alif',
    'non_joining',
    'ا',
    1,
    'published',
    timezone('utc', now())
  ),
  (
    '50000000-0000-4000-8000-000000000002',
    'bay',
    'ب',
    'بے',
    'Bay',
    'joining',
    'ب',
    1,
    'published',
    timezone('utc', now())
  ),
  (
    '50000000-0000-4000-8000-000000000003',
    'pay',
    'پ',
    'پے',
    'Pay',
    'joining',
    'پ',
    1,
    'published',
    timezone('utc', now())
  )
on conflict (id) do update set
  urdu_name = excluded.urdu_name,
  roman_name = excluded.roman_name,
  joining_behavior = excluded.joining_behavior,
  isolated_form = excluded.isolated_form,
  difficulty = excluded.difficulty,
  status = excluded.status,
  published_at = excluded.published_at;

insert into public.letter_sounds (
  letter_id, label, ipa, romanization, sort_order
)
values
  ('50000000-0000-4000-8000-000000000001', 'Alif', 'aː', 'a / aa', 0),
  ('50000000-0000-4000-8000-000000000002', 'Bay', 'b', 'b', 0),
  ('50000000-0000-4000-8000-000000000003', 'Pay', 'p', 'p', 0)
on conflict (letter_id, sort_order) do update set
  label = excluded.label,
  ipa = excluded.ipa,
  romanization = excluded.romanization;

insert into public.vocabulary_items (
  id,
  slug,
  urdu_text,
  preferred_roman_urdu,
  english_meaning,
  part_of_speech,
  difficulty,
  status,
  published_at
)
values
  (
    '51000000-0000-4000-8000-000000000001',
    'aam',
    'آم',
    'aam',
    'mango',
    'noun',
    1,
    'published',
    timezone('utc', now())
  ),
  (
    '51000000-0000-4000-8000-000000000002',
    'paani',
    'پانی',
    'paani',
    'water',
    'noun',
    1,
    'published',
    timezone('utc', now())
  ),
  (
    '51000000-0000-4000-8000-000000000003',
    'baap',
    'باپ',
    'baap',
    'father',
    'noun',
    1,
    'published',
    timezone('utc', now())
  )
on conflict (id) do update set
  urdu_text = excluded.urdu_text,
  preferred_roman_urdu = excluded.preferred_roman_urdu,
  english_meaning = excluded.english_meaning,
  part_of_speech = excluded.part_of_speech,
  difficulty = excluded.difficulty,
  status = excluded.status,
  published_at = excluded.published_at;

insert into public.letter_examples (letter_id, vocabulary_item_id, sort_order)
values
  (
    '50000000-0000-4000-8000-000000000001',
    '51000000-0000-4000-8000-000000000001',
    0
  ),
  (
    '50000000-0000-4000-8000-000000000002',
    '51000000-0000-4000-8000-000000000003',
    0
  ),
  (
    '50000000-0000-4000-8000-000000000003',
    '51000000-0000-4000-8000-000000000002',
    0
  )
on conflict (letter_id, vocabulary_item_id) do update set
  sort_order = excluded.sort_order;

insert into public.lesson_vocabulary (
  lesson_id, vocabulary_item_id, is_new, sort_order
)
values
  (
    '40000000-0000-4000-8000-000000000002',
    '51000000-0000-4000-8000-000000000001',
    true,
    0
  ),
  (
    '40000000-0000-4000-8000-000000000002',
    '51000000-0000-4000-8000-000000000002',
    true,
    1
  ),
  (
    '40000000-0000-4000-8000-000000000003',
    '51000000-0000-4000-8000-000000000003',
    true,
    0
  )
on conflict (lesson_id, vocabulary_item_id) do update set
  is_new = excluded.is_new,
  sort_order = excluded.sort_order;

insert into public.exercises (
  id,
  lesson_id,
  slug,
  exercise_type,
  prompt_urdu,
  prompt_roman_urdu,
  prompt_english,
  instructions,
  difficulty,
  sort_order,
  config,
  status,
  published_at
)
values
  (
    '60000000-0000-4000-8000-000000000001',
    '40000000-0000-4000-8000-000000000001',
    'find-alif',
    'identify_letter_sound',
    'الف کون سا حرف ہے؟',
    'Alif kaun sa harf hai?',
    'Which letter is Alif?',
    'Choose the matching Urdu letter.',
    1,
    0,
    '{"direction":"sound_to_letter"}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000002',
    '40000000-0000-4000-8000-000000000001',
    'find-bay-sound',
    'identify_letter_sound',
    'ب کی آواز والا حرف چنیں۔',
    'B ki aawaaz wala harf chunein.',
    'Which letter makes the b sound?',
    'Listen or read, then choose the letter.',
    1,
    1,
    '{"direction":"sound_to_letter"}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000003',
    '40000000-0000-4000-8000-000000000002',
    'aam-meaning',
    'match_urdu_english',
    'آم',
    'aam',
    'What does آم mean?',
    'Choose the English meaning.',
    1,
    0,
    '{"pairCount":3}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000004',
    '40000000-0000-4000-8000-000000000002',
    'paani-meaning',
    'match_urdu_english',
    'پانی',
    'paani',
    'What does پانی mean?',
    'Choose the English meaning.',
    1,
    1,
    '{"pairCount":3}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000005',
    '40000000-0000-4000-8000-000000000003',
    'baap-roman',
    'match_urdu_roman',
    'باپ',
    'baap',
    'Choose the Roman Urdu for باپ.',
    'Match the Urdu script to beginner Roman Urdu.',
    1,
    0,
    '{"pairCount":3}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000006',
    '40000000-0000-4000-8000-000000000003',
    'aam-roman',
    'match_urdu_roman',
    'آم',
    'aam',
    'Choose the Roman Urdu for آم.',
    'Match the Urdu script to beginner Roman Urdu.',
    1,
    1,
    '{"pairCount":3}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000007',
    '40000000-0000-4000-8000-000000000004',
    'story-mango-question',
    'passage_comprehension',
    'ابا آم لائے۔',
    'Abba aam laaye.',
    'What did Abba bring?',
    'Read the tiny story, then choose the answer.',
    1,
    0,
    '{"passageUrdu":"ابا گھر آئے۔ ابا آم لائے۔"}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000008',
    '40000000-0000-4000-8000-000000000005',
    'checkpoint-alif',
    'identify_letter_sound',
    'الف کون سا ہے؟',
    'Alif kaun sa hai?',
    'Which one is Alif?',
    'Choose the Urdu letter.',
    1,
    0,
    '{"direction":"sound_to_letter"}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000009',
    '40000000-0000-4000-8000-000000000005',
    'checkpoint-paani',
    'match_urdu_english',
    'پانی',
    'paani',
    'Choose the meaning of پانی.',
    'Choose the English meaning.',
    1,
    1,
    '{"pairCount":3}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000010',
    '40000000-0000-4000-8000-000000000006',
    'boss-bay',
    'identify_letter_sound',
    'ب کی آواز کون سا حرف بناتا ہے؟',
    null,
    'Which letter makes the b sound?',
    'Choose without Roman Urdu support.',
    2,
    0,
    '{"direction":"sound_to_letter"}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000011',
    '40000000-0000-4000-8000-000000000006',
    'boss-paani-roman',
    'match_urdu_roman',
    'پانی',
    null,
    'Choose the Roman Urdu for پانی.',
    'Choose without a hint.',
    2,
    1,
    '{"pairCount":3}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000012',
    '40000000-0000-4000-8000-000000000006',
    'boss-story',
    'passage_comprehension',
    'ابا آم لائے۔',
    null,
    'Who brought the mango?',
    'Read the sentence and choose the answer.',
    2,
    2,
    '{"passageUrdu":"ابا آم لائے۔"}',
    'published',
    timezone('utc', now())
  ),
  (
    '60000000-0000-4000-8000-000000000013',
    '40000000-0000-4000-8000-000000000007',
    'preview-pay',
    'identify_letter_sound',
    'پ کون سا حرف ہے؟',
    'Pay kaun sa harf hai?',
    'Which letter is Pay?',
    'Choose the Urdu letter.',
    2,
    0,
    '{"direction":"sound_to_letter"}',
    'published',
    timezone('utc', now())
  )
on conflict (id) do update set
  lesson_id = excluded.lesson_id,
  slug = excluded.slug,
  exercise_type = excluded.exercise_type,
  prompt_urdu = excluded.prompt_urdu,
  prompt_roman_urdu = excluded.prompt_roman_urdu,
  prompt_english = excluded.prompt_english,
  instructions = excluded.instructions,
  difficulty = excluded.difficulty,
  sort_order = excluded.sort_order,
  config = excluded.config,
  status = excluded.status,
  published_at = excluded.published_at;

insert into public.answer_options (
  exercise_id,
  urdu_text,
  roman_urdu,
  english_text,
  is_correct,
  feedback,
  sort_order
)
values
  ('60000000-0000-4000-8000-000000000001', 'ا', 'Alif', null, true, 'Alif is the simple upright letter ا.', 0),
  ('60000000-0000-4000-8000-000000000001', 'ب', 'Bay', null, false, 'Bay has one dot below.', 1),
  ('60000000-0000-4000-8000-000000000001', 'پ', 'Pay', null, false, 'Pay has three dots below.', 2),
  ('60000000-0000-4000-8000-000000000002', 'ب', 'Bay', null, true, 'Bay represents the b sound.', 0),
  ('60000000-0000-4000-8000-000000000002', 'ا', 'Alif', null, false, 'Alif does not represent the b sound.', 1),
  ('60000000-0000-4000-8000-000000000002', 'پ', 'Pay', null, false, 'Pay represents the p sound.', 2),
  ('60000000-0000-4000-8000-000000000003', null, null, 'Mango', true, 'آم means mango.', 0),
  ('60000000-0000-4000-8000-000000000003', null, null, 'Water', false, 'Water is پانی.', 1),
  ('60000000-0000-4000-8000-000000000003', null, null, 'Father', false, 'Father is باپ or ابا.', 2),
  ('60000000-0000-4000-8000-000000000004', null, null, 'Water', true, 'پانی means water.', 0),
  ('60000000-0000-4000-8000-000000000004', null, null, 'Mango', false, 'Mango is آم.', 1),
  ('60000000-0000-4000-8000-000000000004', null, null, 'Father', false, 'Father is باپ or ابا.', 2),
  ('60000000-0000-4000-8000-000000000005', null, 'baap', null, true, 'باپ is written baap in beginner Roman Urdu.', 0),
  ('60000000-0000-4000-8000-000000000005', null, 'aam', null, false, 'aam represents آم.', 1),
  ('60000000-0000-4000-8000-000000000005', null, 'paani', null, false, 'paani represents پانی.', 2),
  ('60000000-0000-4000-8000-000000000006', null, 'aam', null, true, 'آم is written aam in beginner Roman Urdu.', 0),
  ('60000000-0000-4000-8000-000000000006', null, 'baap', null, false, 'baap represents باپ.', 1),
  ('60000000-0000-4000-8000-000000000006', null, 'paani', null, false, 'paani represents پانی.', 2),
  ('60000000-0000-4000-8000-000000000007', null, null, 'A mango', true, 'Abba brought a mango.', 0),
  ('60000000-0000-4000-8000-000000000007', null, null, 'Water', false, 'The story says آم, which means mango.', 1),
  ('60000000-0000-4000-8000-000000000007', null, null, 'A book', false, 'The story says that Abba brought a mango.', 2),
  ('60000000-0000-4000-8000-000000000008', 'ا', 'Alif', null, true, 'That is Alif.', 0),
  ('60000000-0000-4000-8000-000000000008', 'ب', 'Bay', null, false, 'That is Bay.', 1),
  ('60000000-0000-4000-8000-000000000008', 'پ', 'Pay', null, false, 'That is Pay.', 2),
  ('60000000-0000-4000-8000-000000000009', null, null, 'Water', true, 'پانی means water.', 0),
  ('60000000-0000-4000-8000-000000000009', null, null, 'Mango', false, 'Mango is آم.', 1),
  ('60000000-0000-4000-8000-000000000009', null, null, 'Father', false, 'Father is باپ or ابا.', 2),
  ('60000000-0000-4000-8000-000000000010', 'ب', null, null, true, 'Bay represents the b sound.', 0),
  ('60000000-0000-4000-8000-000000000010', 'ا', null, null, false, 'Alif is not the b sound.', 1),
  ('60000000-0000-4000-8000-000000000010', 'پ', null, null, false, 'Pay represents the p sound.', 2),
  ('60000000-0000-4000-8000-000000000011', null, 'paani', null, true, 'پانی is written paani.', 0),
  ('60000000-0000-4000-8000-000000000011', null, 'aam', null, false, 'aam represents آم.', 1),
  ('60000000-0000-4000-8000-000000000011', null, 'baap', null, false, 'baap represents باپ.', 2),
  ('60000000-0000-4000-8000-000000000012', null, null, 'Abba', true, 'ابا means Abba or father.', 0),
  ('60000000-0000-4000-8000-000000000012', null, null, 'A friend', false, 'The sentence begins with ابا.', 1),
  ('60000000-0000-4000-8000-000000000012', null, null, 'A teacher', false, 'The sentence says ابا brought the mango.', 2),
  ('60000000-0000-4000-8000-000000000013', 'پ', 'Pay', null, true, 'Pay is پ with three dots below.', 0),
  ('60000000-0000-4000-8000-000000000013', 'ب', 'Bay', null, false, 'Bay has one dot below.', 1),
  ('60000000-0000-4000-8000-000000000013', 'ا', 'Alif', null, false, 'Alif is the upright ا.', 2);

insert into public.stories (
  id,
  slug,
  track_id,
  section_id,
  lesson_id,
  title,
  urdu_title,
  description,
  difficulty,
  status,
  published_at
)
values (
  '70000000-0000-4000-8000-000000000001',
  'mango-at-home',
  '10000000-0000-4000-8000-000000000001',
  '20000000-0000-4000-8000-000000000001',
  '40000000-0000-4000-8000-000000000004',
  'A Mango at Home',
  'گھر میں آم',
  'A two-sentence beginner story about Abba bringing home a mango.',
  1,
  'published',
  timezone('utc', now())
)
on conflict (id) do update set
  title = excluded.title,
  urdu_title = excluded.urdu_title,
  description = excluded.description,
  difficulty = excluded.difficulty,
  status = excluded.status,
  published_at = excluded.published_at;

insert into public.story_segments (
  id, story_id, urdu_text, roman_urdu, english_text, sort_order
)
values
  (
    '71000000-0000-4000-8000-000000000001',
    '70000000-0000-4000-8000-000000000001',
    'ابا گھر آئے۔',
    'Abba ghar aaye.',
    'Abba came home.',
    0
  ),
  (
    '71000000-0000-4000-8000-000000000002',
    '70000000-0000-4000-8000-000000000001',
    'ابا آم لائے۔',
    'Abba aam laaye.',
    'Abba brought a mango.',
    1
  )
on conflict (id) do update set
  urdu_text = excluded.urdu_text,
  roman_urdu = excluded.roman_urdu,
  english_text = excluded.english_text,
  sort_order = excluded.sort_order;

insert into public.story_questions (
  story_id, exercise_id, story_segment_id, sort_order
)
values (
  '70000000-0000-4000-8000-000000000001',
  '60000000-0000-4000-8000-000000000007',
  '71000000-0000-4000-8000-000000000002',
  0
)
on conflict (story_id, exercise_id) do update set
  story_segment_id = excluded.story_segment_id,
  sort_order = excluded.sort_order;

insert into public.assessments (
  id,
  slug,
  section_id,
  lesson_id,
  assessment_kind,
  title,
  passing_percentage,
  max_lives,
  unlocks_section_id,
  failure_guidance,
  status,
  published_at
)
values
  (
    '72000000-0000-4000-8000-000000000001',
    'alphabet-checkpoint',
    '20000000-0000-4000-8000-000000000001',
    '40000000-0000-4000-8000-000000000005',
    'checkpoint',
    'Alphabet Checkpoint',
    60,
    3,
    null,
    'Review Meet Alif and First Words, then retry when you feel ready.',
    'published',
    timezone('utc', now())
  ),
  (
    '72000000-0000-4000-8000-000000000002',
    'alphabet-boss',
    '20000000-0000-4000-8000-000000000001',
    '40000000-0000-4000-8000-000000000006',
    'boss',
    'Alphabet Boss',
    70,
    3,
    '20000000-0000-4000-8000-000000000002',
    'Practice Meet Alif, Script Partners, and A Mango at Home before challenging the boss again.',
    'published',
    timezone('utc', now())
  )
on conflict (id) do update set
  title = excluded.title,
  passing_percentage = excluded.passing_percentage,
  max_lives = excluded.max_lives,
  unlocks_section_id = excluded.unlocks_section_id,
  failure_guidance = excluded.failure_guidance,
  status = excluded.status,
  published_at = excluded.published_at;

insert into public.assessment_coverage (
  assessment_id, skill_area, minimum_questions, weight
)
values
  ('72000000-0000-4000-8000-000000000001', 'reading', 1, 50),
  ('72000000-0000-4000-8000-000000000001', 'vocabulary', 1, 50),
  ('72000000-0000-4000-8000-000000000002', 'reading', 1, 30),
  ('72000000-0000-4000-8000-000000000002', 'vocabulary', 1, 30),
  ('72000000-0000-4000-8000-000000000002', 'comprehension', 1, 40)
on conflict (assessment_id, skill_area) do update set
  minimum_questions = excluded.minimum_questions,
  weight = excluded.weight;

insert into public.assessment_exercises (
  assessment_id, exercise_id, sort_order
)
values
  (
    '72000000-0000-4000-8000-000000000001',
    '60000000-0000-4000-8000-000000000008',
    0
  ),
  (
    '72000000-0000-4000-8000-000000000001',
    '60000000-0000-4000-8000-000000000009',
    1
  ),
  (
    '72000000-0000-4000-8000-000000000002',
    '60000000-0000-4000-8000-000000000010',
    0
  ),
  (
    '72000000-0000-4000-8000-000000000002',
    '60000000-0000-4000-8000-000000000011',
    1
  ),
  (
    '72000000-0000-4000-8000-000000000002',
    '60000000-0000-4000-8000-000000000012',
    2
  )
on conflict (assessment_id, exercise_id) do update set
  sort_order = excluded.sort_order;

insert into public.content_versions (
  entity_type,
  entity_id,
  version_number,
  snapshot,
  change_summary
)
values (
  'track',
  '10000000-0000-4000-8000-000000000001',
  1,
  jsonb_build_object(
    'slug', 'urdu-foundations',
    'sectionCount', 2,
    'publishedLessonCount', 7,
    'phase', 7
  ),
  'Publish the first complete learning loop from Meet Alif through the Alphabet boss.'
)
on conflict (entity_type, entity_id, version_number) do nothing;
