create type public.lesson_kind as enum (
  'standard',
  'story',
  'checkpoint',
  'boss'
);

create type public.exercise_type as enum (
  'choose_image',
  'match_urdu_english',
  'match_urdu_roman',
  'arrange_sentence',
  'select_missing_word',
  'listen_choose',
  'hear_word_select_meaning',
  'identify_letter_sound',
  'type_short_answer',
  'passage_comprehension'
);

create type public.skill_area as enum (
  'reading',
  'listening',
  'vocabulary',
  'grammar',
  'comprehension'
);

create type public.media_asset_type as enum (
  'image',
  'audio_normal',
  'audio_slow'
);

create type public.vocabulary_alternative_kind as enum (
  'urdu',
  'roman_urdu',
  'english'
);

create type public.letter_joining_behavior as enum (
  'joining',
  'non_joining',
  'conditional'
);

create type public.assessment_kind as enum (
  'checkpoint',
  'boss'
);

create type public.content_entity_type as enum (
  'track',
  'section',
  'unit',
  'lesson',
  'exercise',
  'vocabulary_item',
  'letter',
  'grammar_concept',
  'story',
  'assessment',
  'media_asset'
);

alter table public.lessons
add column lesson_kind public.lesson_kind not null default 'standard',
add column difficulty smallint not null default 1
  check (difficulty between 1 and 5),
add column objective text
  check (objective is null or char_length(trim(objective)) between 1 and 500);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  asset_type public.media_asset_type not null,
  storage_bucket text not null
    check (storage_bucket in ('public-media', 'private-media')),
  storage_path text not null
    check (char_length(trim(storage_path)) between 1 and 500),
  mime_type text not null
    check (char_length(trim(mime_type)) between 3 and 120),
  byte_size bigint not null check (byte_size > 0),
  duration_ms integer check (duration_ms is null or duration_ms > 0),
  width_px integer check (width_px is null or width_px > 0),
  height_px integer check (height_px is null or height_px > 0),
  alt_text text check (
    alt_text is null or char_length(trim(alt_text)) between 1 and 500
  ),
  transcript text check (
    transcript is null or char_length(trim(transcript)) between 1 and 5000
  ),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (storage_bucket, storage_path),
  constraint media_assets_accessibility_metadata check (
    (
      asset_type = 'image'
      and width_px is not null
      and height_px is not null
      and alt_text is not null
      and duration_ms is null
      and transcript is null
    )
    or (
      asset_type in ('audio_normal', 'audio_slow')
      and duration_ms is not null
      and transcript is not null
      and width_px is null
      and height_px is null
      and alt_text is null
    )
  ),
  constraint media_assets_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.vocabulary_items (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  urdu_text text not null
    check (char_length(trim(urdu_text)) between 1 and 200),
  preferred_roman_urdu text not null
    check (char_length(trim(preferred_roman_urdu)) between 1 and 200),
  english_meaning text not null
    check (char_length(trim(english_meaning)) between 1 and 500),
  part_of_speech text
    check (part_of_speech is null or char_length(trim(part_of_speech)) between 1 and 80),
  difficulty smallint not null default 1
    check (difficulty between 1 and 5),
  image_asset_id uuid references public.media_assets (id) on delete set null,
  normal_audio_asset_id uuid references public.media_assets (id) on delete set null,
  slow_audio_asset_id uuid references public.media_assets (id) on delete set null,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint vocabulary_items_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.vocabulary_alternatives (
  id uuid primary key default gen_random_uuid(),
  vocabulary_item_id uuid not null
    references public.vocabulary_items (id) on delete cascade,
  alternative_kind public.vocabulary_alternative_kind not null,
  value text not null check (char_length(trim(value)) between 1 and 200),
  created_at timestamptz not null default timezone('utc', now()),
  unique (vocabulary_item_id, alternative_kind, value)
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  label text not null check (char_length(trim(label)) between 1 and 80),
  description text
    check (description is null or char_length(trim(description)) between 1 and 500),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint tags_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.vocabulary_tags (
  vocabulary_item_id uuid not null
    references public.vocabulary_items (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (vocabulary_item_id, tag_id)
);

create table public.lesson_vocabulary (
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  vocabulary_item_id uuid not null
    references public.vocabulary_items (id) on delete restrict,
  is_new boolean not null default false,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (lesson_id, vocabulary_item_id),
  unique (lesson_id, sort_order)
);

create table public.letters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  character text not null unique
    check (char_length(trim(character)) between 1 and 8),
  urdu_name text not null
    check (char_length(trim(urdu_name)) between 1 and 80),
  roman_name text not null
    check (char_length(trim(roman_name)) between 1 and 80),
  joining_behavior public.letter_joining_behavior not null,
  isolated_form text check (
    isolated_form is null or char_length(trim(isolated_form)) between 1 and 8
  ),
  initial_form text check (
    initial_form is null or char_length(trim(initial_form)) between 1 and 8
  ),
  medial_form text check (
    medial_form is null or char_length(trim(medial_form)) between 1 and 8
  ),
  final_form text check (
    final_form is null or char_length(trim(final_form)) between 1 and 8
  ),
  difficulty smallint not null default 1
    check (difficulty between 1 and 5),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint letters_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.letter_sounds (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters (id) on delete cascade,
  label text not null check (char_length(trim(label)) between 1 and 80),
  ipa text check (ipa is null or char_length(trim(ipa)) between 1 and 80),
  romanization text not null
    check (char_length(trim(romanization)) between 1 and 80),
  normal_audio_asset_id uuid references public.media_assets (id) on delete set null,
  slow_audio_asset_id uuid references public.media_assets (id) on delete set null,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  unique (letter_id, sort_order),
  unique (letter_id, label)
);

create table public.letter_examples (
  letter_id uuid not null references public.letters (id) on delete cascade,
  vocabulary_item_id uuid not null
    references public.vocabulary_items (id) on delete restrict,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (letter_id, vocabulary_item_id),
  unique (letter_id, sort_order)
);

create table public.grammar_concepts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name text not null check (char_length(trim(name)) between 1 and 120),
  short_explanation text not null
    check (char_length(trim(short_explanation)) between 1 and 1500),
  difficulty smallint not null default 1
    check (difficulty between 1 and 5),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint grammar_concepts_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.grammar_examples (
  id uuid primary key default gen_random_uuid(),
  grammar_concept_id uuid not null
    references public.grammar_concepts (id) on delete cascade,
  urdu_text text not null
    check (char_length(trim(urdu_text)) between 1 and 1000),
  roman_urdu text
    check (roman_urdu is null or char_length(trim(roman_urdu)) between 1 and 1000),
  english_text text not null
    check (char_length(trim(english_text)) between 1 and 1000),
  explanation text
    check (explanation is null or char_length(trim(explanation)) between 1 and 1000),
  normal_audio_asset_id uuid references public.media_assets (id) on delete set null,
  slow_audio_asset_id uuid references public.media_assets (id) on delete set null,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  unique (grammar_concept_id, sort_order)
);

create table public.lesson_grammar_concepts (
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  grammar_concept_id uuid not null
    references public.grammar_concepts (id) on delete restrict,
  is_new boolean not null default false,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (lesson_id, grammar_concept_id),
  unique (lesson_id, sort_order)
);

create or replace function private.exercise_config_is_valid(
  candidate_type public.exercise_type,
  candidate_config jsonb
)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select
    jsonb_typeof(candidate_config) = 'object'
    and case candidate_type
      when 'choose_image' then
        candidate_config ->> 'promptMode' in ('text', 'audio')
      when 'match_urdu_english' then
        (candidate_config ->> 'pairCount') ~ '^[2-9][0-9]*$'
      when 'match_urdu_roman' then
        (candidate_config ->> 'pairCount') ~ '^[2-9][0-9]*$'
      when 'arrange_sentence' then
        jsonb_typeof(candidate_config -> 'tokens') = 'array'
        and jsonb_array_length(candidate_config -> 'tokens') >= 2
      when 'select_missing_word' then
        position('___' in coalesce(candidate_config ->> 'sentenceTemplate', '')) > 0
      when 'listen_choose' then
        candidate_config ->> 'audioMode' in ('normal', 'slow', 'both')
      when 'hear_word_select_meaning' then
        candidate_config ->> 'answerMode' in ('text', 'image', 'both')
      when 'identify_letter_sound' then
        candidate_config ->> 'direction' in ('letter_to_sound', 'sound_to_letter')
      when 'type_short_answer' then
        candidate_config ->> 'inputMode' in ('urdu', 'roman_urdu', 'either')
      when 'passage_comprehension' then
        char_length(trim(coalesce(candidate_config ->> 'passageUrdu', ''))) > 0
      else false
    end;
$$;

revoke all on function private.exercise_config_is_valid(
  public.exercise_type,
  jsonb
) from public;

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  slug text not null
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  exercise_type public.exercise_type not null,
  prompt_urdu text
    check (prompt_urdu is null or char_length(trim(prompt_urdu)) between 1 and 2000),
  prompt_roman_urdu text
    check (
      prompt_roman_urdu is null
      or char_length(trim(prompt_roman_urdu)) between 1 and 2000
    ),
  prompt_english text
    check (
      prompt_english is null
      or char_length(trim(prompt_english)) between 1 and 2000
    ),
  instructions text
    check (instructions is null or char_length(trim(instructions)) between 1 and 500),
  difficulty smallint not null default 1
    check (difficulty between 1 and 5),
  sort_order integer not null check (sort_order >= 0),
  config jsonb not null default '{}'::jsonb,
  normal_audio_asset_id uuid references public.media_assets (id) on delete set null,
  slow_audio_asset_id uuid references public.media_assets (id) on delete set null,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (lesson_id, slug),
  unique (lesson_id, sort_order),
  constraint exercises_have_a_prompt check (
    num_nonnulls(prompt_urdu, prompt_roman_urdu, prompt_english, normal_audio_asset_id) > 0
  ),
  constraint exercises_have_valid_type_config check (
    private.exercise_config_is_valid(exercise_type, config)
  ),
  constraint exercises_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.answer_options (
  id uuid primary key default gen_random_uuid(),
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  urdu_text text
    check (urdu_text is null or char_length(trim(urdu_text)) between 1 and 1000),
  roman_urdu text
    check (roman_urdu is null or char_length(trim(roman_urdu)) between 1 and 1000),
  english_text text
    check (english_text is null or char_length(trim(english_text)) between 1 and 1000),
  image_asset_id uuid references public.media_assets (id) on delete set null,
  normal_audio_asset_id uuid references public.media_assets (id) on delete set null,
  slow_audio_asset_id uuid references public.media_assets (id) on delete set null,
  is_correct boolean not null default false,
  feedback text
    check (feedback is null or char_length(trim(feedback)) between 1 and 1000),
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (exercise_id, sort_order),
  constraint answer_options_have_content check (
    num_nonnulls(
      urdu_text,
      roman_urdu,
      english_text,
      image_asset_id,
      normal_audio_asset_id
    ) > 0
  )
);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  track_id uuid references public.tracks (id) on delete cascade,
  section_id uuid references public.sections (id) on delete cascade,
  lesson_id uuid unique references public.lessons (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 120),
  urdu_title text
    check (urdu_title is null or char_length(trim(urdu_title)) between 1 and 160),
  description text
    check (description is null or char_length(trim(description)) between 1 and 1000),
  difficulty smallint not null default 1
    check (difficulty between 1 and 5),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint stories_have_a_curriculum_parent check (
    num_nonnulls(track_id, section_id, lesson_id) >= 1
  ),
  constraint stories_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.story_segments (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  urdu_text text not null
    check (char_length(trim(urdu_text)) between 1 and 5000),
  roman_urdu text
    check (roman_urdu is null or char_length(trim(roman_urdu)) between 1 and 5000),
  english_text text
    check (english_text is null or char_length(trim(english_text)) between 1 and 5000),
  normal_audio_asset_id uuid references public.media_assets (id) on delete set null,
  slow_audio_asset_id uuid references public.media_assets (id) on delete set null,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (story_id, sort_order)
);

create table public.story_questions (
  story_id uuid not null references public.stories (id) on delete cascade,
  exercise_id uuid not null unique references public.exercises (id) on delete cascade,
  story_segment_id uuid references public.story_segments (id) on delete set null,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (story_id, exercise_id),
  unique (story_id, sort_order)
);

create table public.assessments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique
    check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  section_id uuid not null references public.sections (id) on delete cascade,
  lesson_id uuid not null unique references public.lessons (id) on delete cascade,
  assessment_kind public.assessment_kind not null,
  title text not null check (char_length(trim(title)) between 1 and 120),
  passing_percentage smallint not null
    check (passing_percentage between 50 and 100),
  max_lives smallint not null default 3
    check (max_lives between 1 and 10),
  unlocks_section_id uuid references public.sections (id) on delete set null,
  failure_guidance text
    check (
      failure_guidance is null
      or char_length(trim(failure_guidance)) between 1 and 1000
    ),
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (section_id, assessment_kind),
  constraint assessments_publication_timestamp check (
    (status = 'draft' and published_at is null)
    or (status in ('published', 'archived') and published_at is not null)
  )
);

create table public.assessment_coverage (
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  skill_area public.skill_area not null,
  minimum_questions smallint not null check (minimum_questions > 0),
  weight smallint not null check (weight between 1 and 100),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (assessment_id, skill_area)
);

create table public.assessment_exercises (
  assessment_id uuid not null references public.assessments (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete restrict,
  sort_order integer not null check (sort_order >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  primary key (assessment_id, exercise_id),
  unique (assessment_id, sort_order)
);

create table public.lesson_skills (
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  skill_area public.skill_area not null,
  weight smallint not null check (weight between 1 and 100),
  is_primary boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (lesson_id, skill_area)
);

create table public.content_versions (
  id uuid primary key default gen_random_uuid(),
  entity_type public.content_entity_type not null,
  entity_id uuid not null,
  version_number integer not null check (version_number > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object'),
  change_summary text
    check (change_summary is null or char_length(trim(change_summary)) between 1 and 500),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (entity_type, entity_id, version_number)
);

comment on table public.content_versions is
  'Immutable curriculum snapshots. The polymorphic entity ID intentionally has no foreign key so version history survives content deletion and remains independent from learner completion.';

create or replace function private.validate_exercise_answers()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.exercises as exercise
    where not exists (
      select 1
      from public.answer_options as answer
      where answer.exercise_id = exercise.id
        and answer.is_correct
    )
  ) then
    raise exception 'Every exercise requires at least one correct answer option.'
      using errcode = 'check_violation';
  end if;

  if exists (
    select 1
    from public.exercises as exercise
    where exercise.exercise_type in (
      'choose_image',
      'match_urdu_english',
      'match_urdu_roman',
      'select_missing_word',
      'listen_choose',
      'hear_word_select_meaning',
      'identify_letter_sound',
      'passage_comprehension'
    )
    and (
      select count(*)
      from public.answer_options as answer
      where answer.exercise_id = exercise.id
    ) < 2
  ) then
    raise exception 'Choice and matching exercises require at least two answer options.'
      using errcode = 'check_violation';
  end if;

  if exists (
    select 1
    from public.exercises as exercise
    join public.answer_options as answer on answer.exercise_id = exercise.id
    where exercise.exercise_type = 'choose_image'
      and answer.image_asset_id is null
  ) then
    raise exception 'Every choose-image answer option requires an image asset.'
      using errcode = 'check_violation';
  end if;

  return null;
end;
$$;

revoke all on function private.validate_exercise_answers() from public;

create constraint trigger exercises_validate_answers
after insert or update or delete on public.exercises
deferrable initially deferred
for each row execute function private.validate_exercise_answers();

create constraint trigger answer_options_validate_exercise
after insert or update or delete on public.answer_options
deferrable initially deferred
for each row execute function private.validate_exercise_answers();

create or replace function private.validate_curriculum_hierarchy()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.sections as section
    join public.tracks as track on track.id = section.track_id
    where section.status = 'published' and track.status <> 'published'
  ) or exists (
    select 1
    from public.units as unit
    join public.sections as section on section.id = unit.section_id
    where unit.status = 'published' and section.status <> 'published'
  ) or exists (
    select 1
    from public.lessons as lesson
    join public.units as unit on unit.id = lesson.unit_id
    where lesson.status = 'published' and unit.status <> 'published'
  ) or exists (
    select 1
    from public.exercises as exercise
    join public.lessons as lesson on lesson.id = exercise.lesson_id
    where exercise.status = 'published' and lesson.status <> 'published'
  ) then
    raise exception 'Published curriculum requires a fully published parent hierarchy.'
      using errcode = 'check_violation';
  end if;

  if exists (
    select 1
    from public.lessons as lesson
    where lesson.status = 'published'
      and not exists (
        select 1
        from public.exercises as exercise
        where exercise.lesson_id = lesson.id
          and exercise.status = 'published'
      )
  ) then
    raise exception 'A published lesson requires at least one published exercise.'
      using errcode = 'check_violation';
  end if;

  if exists (
    select 1
    from public.stories as story
    left join public.lessons as lesson on lesson.id = story.lesson_id
    left join public.units as lesson_unit on lesson_unit.id = lesson.unit_id
    left join public.sections as lesson_section on lesson_section.id = lesson_unit.section_id
    left join public.sections as parent_section on parent_section.id = story.section_id
    left join public.tracks as parent_track on parent_track.id = story.track_id
    where
      (story.lesson_id is not null and lesson.lesson_kind <> 'story')
      or (
        story.section_id is not null
        and story.lesson_id is not null
        and story.section_id <> lesson_section.id
      )
      or (
        story.track_id is not null
        and story.section_id is not null
        and story.track_id <> parent_section.track_id
      )
      or (
        story.track_id is not null
        and story.lesson_id is not null
        and story.track_id <> lesson_section.track_id
      )
      or (
        story.status = 'published'
        and (
          (story.lesson_id is not null and lesson.status <> 'published')
          or (story.section_id is not null and parent_section.status <> 'published')
          or (story.track_id is not null and parent_track.status <> 'published')
        )
      )
  ) then
    raise exception 'A story must match its curriculum hierarchy and published parent state.'
      using errcode = 'check_violation';
  end if;

  if exists (
    select 1
    from public.stories as story
    where story.status = 'published'
      and (
        not exists (
          select 1 from public.story_segments as segment
          where segment.story_id = story.id
        )
        or not exists (
          select 1 from public.story_questions as question
          where question.story_id = story.id
        )
      )
  ) then
    raise exception 'A published story requires at least one segment and comprehension question.'
      using errcode = 'check_violation';
  end if;

  if exists (
    select 1
    from public.story_questions as question
    join public.exercises as exercise on exercise.id = question.exercise_id
    left join public.story_segments as segment on segment.id = question.story_segment_id
    where exercise.exercise_type <> 'passage_comprehension'
      or (segment.id is not null and segment.story_id <> question.story_id)
  ) then
    raise exception 'Story questions must use passage-comprehension exercises and matching segments.'
      using errcode = 'check_violation';
  end if;

  if exists (
    select 1
    from public.assessments as assessment
    join public.lessons as lesson on lesson.id = assessment.lesson_id
    join public.units as unit on unit.id = lesson.unit_id
    join public.sections as section on section.id = assessment.section_id
    left join public.sections as unlocked on unlocked.id = assessment.unlocks_section_id
    where lesson.lesson_kind::text <> assessment.assessment_kind::text
      or unit.section_id <> assessment.section_id
      or (
        assessment.unlocks_section_id is not null
        and unlocked.track_id <> section.track_id
      )
      or (
        assessment.status = 'published'
        and (lesson.status <> 'published' or section.status <> 'published')
      )
  ) then
    raise exception 'An assessment must match its lesson kind, section hierarchy, and unlock track.'
      using errcode = 'check_violation';
  end if;

  if exists (
    select 1
    from public.assessments as assessment
    where assessment.status = 'published'
      and (
        not exists (
          select 1 from public.assessment_coverage as coverage
          where coverage.assessment_id = assessment.id
        )
        or not exists (
          select 1 from public.assessment_exercises as item
          where item.assessment_id = assessment.id
        )
      )
  ) then
    raise exception 'A published assessment requires coverage and exercise records.'
      using errcode = 'check_violation';
  end if;

  return null;
end;
$$;

revoke all on function private.validate_curriculum_hierarchy() from public;

create constraint trigger tracks_validate_curriculum_hierarchy
after insert or update or delete on public.tracks
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger sections_validate_curriculum_hierarchy
after insert or update or delete on public.sections
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger units_validate_curriculum_hierarchy
after insert or update or delete on public.units
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger lessons_validate_curriculum_hierarchy
after insert or update or delete on public.lessons
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger exercises_validate_curriculum_hierarchy
after insert or update or delete on public.exercises
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger stories_validate_curriculum_hierarchy
after insert or update or delete on public.stories
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger story_segments_validate_curriculum_hierarchy
after insert or update or delete on public.story_segments
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger story_questions_validate_curriculum_hierarchy
after insert or update or delete on public.story_questions
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger assessments_validate_curriculum_hierarchy
after insert or update or delete on public.assessments
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger assessment_coverage_validate_curriculum_hierarchy
after insert or update or delete on public.assessment_coverage
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create constraint trigger assessment_exercises_validate_curriculum_hierarchy
after insert or update or delete on public.assessment_exercises
deferrable initially deferred
for each row execute function private.validate_curriculum_hierarchy();

create or replace function private.validate_lesson_skills()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1
    from public.lessons as lesson
    where lesson.status = 'published'
      and (
        (
          select coalesce(sum(mapping.weight), 0)
          from public.lesson_skills as mapping
          where mapping.lesson_id = lesson.id
        ) <> 100
        or (
          select count(*)
          from public.lesson_skills as mapping
          where mapping.lesson_id = lesson.id
            and mapping.is_primary
        ) <> 1
      )
  ) then
    raise exception 'Published lesson skill weights must total 100 with exactly one primary skill.'
      using errcode = 'check_violation';
  end if;

  return null;
end;
$$;

revoke all on function private.validate_lesson_skills() from public;

create constraint trigger lessons_validate_skills
after insert or update or delete on public.lessons
deferrable initially deferred
for each row execute function private.validate_lesson_skills();

create constraint trigger lesson_skills_validate_lesson
after insert or update or delete on public.lesson_skills
deferrable initially deferred
for each row execute function private.validate_lesson_skills();

create index media_assets_status_idx on public.media_assets (status);
create index vocabulary_items_status_idx on public.vocabulary_items (status);
create index vocabulary_alternatives_item_idx
  on public.vocabulary_alternatives (vocabulary_item_id);
create index lesson_vocabulary_item_idx
  on public.lesson_vocabulary (vocabulary_item_id);
create index letter_sounds_letter_idx on public.letter_sounds (letter_id);
create index letter_examples_vocabulary_idx
  on public.letter_examples (vocabulary_item_id);
create index grammar_examples_concept_idx
  on public.grammar_examples (grammar_concept_id);
create index lesson_grammar_concepts_concept_idx
  on public.lesson_grammar_concepts (grammar_concept_id);
create index exercises_lesson_status_order_idx
  on public.exercises (lesson_id, status, sort_order);
create index answer_options_exercise_order_idx
  on public.answer_options (exercise_id, sort_order);
create index stories_section_status_idx
  on public.stories (section_id, status);
create index story_segments_story_order_idx
  on public.story_segments (story_id, sort_order);
create index assessments_section_kind_idx
  on public.assessments (section_id, assessment_kind);
create index assessment_exercises_exercise_idx
  on public.assessment_exercises (exercise_id);
create index content_versions_entity_idx
  on public.content_versions (entity_type, entity_id, version_number desc);

create trigger media_assets_set_updated_at
before update on public.media_assets
for each row execute function private.set_updated_at();

create trigger vocabulary_items_set_updated_at
before update on public.vocabulary_items
for each row execute function private.set_updated_at();

create trigger tags_set_updated_at
before update on public.tags
for each row execute function private.set_updated_at();

create trigger letters_set_updated_at
before update on public.letters
for each row execute function private.set_updated_at();

create trigger grammar_concepts_set_updated_at
before update on public.grammar_concepts
for each row execute function private.set_updated_at();

create trigger exercises_set_updated_at
before update on public.exercises
for each row execute function private.set_updated_at();

create trigger answer_options_set_updated_at
before update on public.answer_options
for each row execute function private.set_updated_at();

create trigger stories_set_updated_at
before update on public.stories
for each row execute function private.set_updated_at();

create trigger story_segments_set_updated_at
before update on public.story_segments
for each row execute function private.set_updated_at();

create trigger assessments_set_updated_at
before update on public.assessments
for each row execute function private.set_updated_at();

alter table public.media_assets enable row level security;
alter table public.vocabulary_items enable row level security;
alter table public.vocabulary_alternatives enable row level security;
alter table public.tags enable row level security;
alter table public.vocabulary_tags enable row level security;
alter table public.lesson_vocabulary enable row level security;
alter table public.letters enable row level security;
alter table public.letter_sounds enable row level security;
alter table public.letter_examples enable row level security;
alter table public.grammar_concepts enable row level security;
alter table public.grammar_examples enable row level security;
alter table public.lesson_grammar_concepts enable row level security;
alter table public.exercises enable row level security;
alter table public.answer_options enable row level security;
alter table public.stories enable row level security;
alter table public.story_segments enable row level security;
alter table public.story_questions enable row level security;
alter table public.assessments enable row level security;
alter table public.assessment_coverage enable row level security;
alter table public.assessment_exercises enable row level security;
alter table public.lesson_skills enable row level security;
alter table public.content_versions enable row level security;

revoke all on table public.media_assets from anon, authenticated;
revoke all on table public.vocabulary_items from anon, authenticated;
revoke all on table public.vocabulary_alternatives from anon, authenticated;
revoke all on table public.tags from anon, authenticated;
revoke all on table public.vocabulary_tags from anon, authenticated;
revoke all on table public.lesson_vocabulary from anon, authenticated;
revoke all on table public.letters from anon, authenticated;
revoke all on table public.letter_sounds from anon, authenticated;
revoke all on table public.letter_examples from anon, authenticated;
revoke all on table public.grammar_concepts from anon, authenticated;
revoke all on table public.grammar_examples from anon, authenticated;
revoke all on table public.lesson_grammar_concepts from anon, authenticated;
revoke all on table public.exercises from anon, authenticated;
revoke all on table public.answer_options from anon, authenticated;
revoke all on table public.stories from anon, authenticated;
revoke all on table public.story_segments from anon, authenticated;
revoke all on table public.story_questions from anon, authenticated;
revoke all on table public.assessments from anon, authenticated;
revoke all on table public.assessment_coverage from anon, authenticated;
revoke all on table public.assessment_exercises from anon, authenticated;
revoke all on table public.lesson_skills from anon, authenticated;
revoke all on table public.content_versions from anon, authenticated;

grant select on table
  public.media_assets,
  public.vocabulary_items,
  public.vocabulary_alternatives,
  public.tags,
  public.vocabulary_tags,
  public.lesson_vocabulary,
  public.letters,
  public.letter_sounds,
  public.letter_examples,
  public.grammar_concepts,
  public.grammar_examples,
  public.lesson_grammar_concepts,
  public.exercises,
  public.answer_options,
  public.stories,
  public.story_segments,
  public.story_questions,
  public.assessments,
  public.assessment_coverage,
  public.assessment_exercises,
  public.lesson_skills
to anon, authenticated;

grant select, insert, update, delete on table
  public.media_assets,
  public.vocabulary_items,
  public.vocabulary_alternatives,
  public.tags,
  public.vocabulary_tags,
  public.lesson_vocabulary,
  public.letters,
  public.letter_sounds,
  public.letter_examples,
  public.grammar_concepts,
  public.grammar_examples,
  public.lesson_grammar_concepts,
  public.exercises,
  public.answer_options,
  public.stories,
  public.story_segments,
  public.story_questions,
  public.assessments,
  public.assessment_coverage,
  public.assessment_exercises,
  public.lesson_skills,
  public.content_versions
to authenticated;

create policy "Published media assets are readable"
on public.media_assets for select to anon, authenticated
using (status = 'published');

create policy "Published vocabulary is readable"
on public.vocabulary_items for select to anon, authenticated
using (status = 'published');

create policy "Published vocabulary alternatives are readable"
on public.vocabulary_alternatives for select to anon, authenticated
using (
  exists (
    select 1 from public.vocabulary_items
    where id = vocabulary_item_id and status = 'published'
  )
);

create policy "Published tags are readable"
on public.tags for select to anon, authenticated
using (status = 'published');

create policy "Published vocabulary tags are readable"
on public.vocabulary_tags for select to anon, authenticated
using (
  exists (
    select 1 from public.vocabulary_items
    where id = vocabulary_item_id and status = 'published'
  )
  and exists (
    select 1 from public.tags
    where id = tag_id and status = 'published'
  )
);

create policy "Published lesson vocabulary is readable"
on public.lesson_vocabulary for select to anon, authenticated
using (
  exists (
    select 1 from public.lessons
    where id = lesson_id and status = 'published'
  )
  and exists (
    select 1 from public.vocabulary_items
    where id = vocabulary_item_id and status = 'published'
  )
);

create policy "Published letters are readable"
on public.letters for select to anon, authenticated
using (status = 'published');

create policy "Published letter sounds are readable"
on public.letter_sounds for select to anon, authenticated
using (
  exists (
    select 1 from public.letters
    where id = letter_id and status = 'published'
  )
);

create policy "Published letter examples are readable"
on public.letter_examples for select to anon, authenticated
using (
  exists (
    select 1 from public.letters
    where id = letter_id and status = 'published'
  )
  and exists (
    select 1 from public.vocabulary_items
    where id = vocabulary_item_id and status = 'published'
  )
);

create policy "Published grammar concepts are readable"
on public.grammar_concepts for select to anon, authenticated
using (status = 'published');

create policy "Published grammar examples are readable"
on public.grammar_examples for select to anon, authenticated
using (
  exists (
    select 1 from public.grammar_concepts
    where id = grammar_concept_id and status = 'published'
  )
);

create policy "Published lesson grammar is readable"
on public.lesson_grammar_concepts for select to anon, authenticated
using (
  exists (
    select 1 from public.lessons
    where id = lesson_id and status = 'published'
  )
  and exists (
    select 1 from public.grammar_concepts
    where id = grammar_concept_id and status = 'published'
  )
);

create policy "Published exercises are readable"
on public.exercises for select to anon, authenticated
using (status = 'published');

create policy "Published answer options are readable"
on public.answer_options for select to anon, authenticated
using (
  exists (
    select 1 from public.exercises
    where id = exercise_id and status = 'published'
  )
);

create policy "Published stories are readable"
on public.stories for select to anon, authenticated
using (status = 'published');

create policy "Published story segments are readable"
on public.story_segments for select to anon, authenticated
using (
  exists (
    select 1 from public.stories
    where id = story_id and status = 'published'
  )
);

create policy "Published story questions are readable"
on public.story_questions for select to anon, authenticated
using (
  exists (
    select 1 from public.stories
    where id = story_id and status = 'published'
  )
);

create policy "Published assessments are readable"
on public.assessments for select to anon, authenticated
using (status = 'published');

create policy "Published assessment coverage is readable"
on public.assessment_coverage for select to anon, authenticated
using (
  exists (
    select 1 from public.assessments
    where id = assessment_id and status = 'published'
  )
);

create policy "Published assessment exercises are readable"
on public.assessment_exercises for select to anon, authenticated
using (
  exists (
    select 1 from public.assessments
    where id = assessment_id and status = 'published'
  )
);

create policy "Published lesson skills are readable"
on public.lesson_skills for select to anon, authenticated
using (
  exists (
    select 1 from public.lessons
    where id = lesson_id and status = 'published'
  )
);

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'media_assets',
    'vocabulary_items',
    'vocabulary_alternatives',
    'tags',
    'vocabulary_tags',
    'lesson_vocabulary',
    'letters',
    'letter_sounds',
    'letter_examples',
    'grammar_concepts',
    'grammar_examples',
    'lesson_grammar_concepts',
    'exercises',
    'answer_options',
    'stories',
    'story_segments',
    'story_questions',
    'assessments',
    'assessment_coverage',
    'assessment_exercises',
    'lesson_skills',
    'content_versions'
  ]
  loop
    execute format(
      'create policy %I on public.%I for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))',
      'Admins can manage ' || table_name,
      table_name
    );
  end loop;
end;
$$;

comment on function private.exercise_config_is_valid(
  public.exercise_type,
  jsonb
) is 'Validates the required type-specific configuration for each UrduGo exercise.';

comment on function private.validate_curriculum_hierarchy() is
  'Deferred curriculum gate for hierarchy, publication, story, and assessment integrity.';

comment on function private.validate_lesson_skills() is
  'Requires published lesson skill mappings to total 100 with one primary area.';
