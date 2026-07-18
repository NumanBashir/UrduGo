create type public.starting_point as enum ('alphabet', 'checkpoint');

alter table public.learner_preferences
add column onboarding_step smallint not null default 1
  check (onboarding_step between 1 and 4),
add column recommended_starting_point public.starting_point,
add column starting_point public.starting_point;

grant update (
  onboarding_step,
  recommended_starting_point,
  starting_point
)
on table public.learner_preferences to authenticated;

comment on column public.learner_preferences.onboarding_step is
  'Next onboarding screen to show: 1 confidence, 2 learning goal, 3 daily goal, 4 recommendation.';

comment on column public.learner_preferences.recommended_starting_point is
  'Rule-based UrduGo recommendation calculated from confidence and learning goal.';

comment on column public.learner_preferences.starting_point is
  'Learner-selected starting point; may differ from the recommendation.';
