revoke select on table public.answer_options from anon, authenticated;

grant select (
  id,
  exercise_id,
  urdu_text,
  roman_urdu,
  english_text,
  image_asset_id,
  normal_audio_asset_id,
  slow_audio_asset_id,
  sort_order,
  created_at,
  updated_at
)
on table public.answer_options to anon, authenticated;

comment on column public.answer_options.is_correct is
  'Server-only answer key. Browser roles intentionally have no select privilege on this column.';

comment on column public.answer_options.feedback is
  'Server-released feedback. Browser roles intentionally have no direct select privilege on this column.';
