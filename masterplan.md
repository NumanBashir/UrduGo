# UrduGo — Application Masterplan

**Document type:** High-level product and technical blueprint  
**Working product name:** UrduGo  
**Primary owner:** Numan  
**Initial use:** Personal Urdu-learning application  
**Future possibility:** Public product for Urdu learners  
**Primary platform:** Mobile-first responsive web application  

---

## 1. Executive Summary

UrduGo is a gamified Urdu-learning application inspired by the successful learning patterns of Duolingo, but designed specifically around the unique challenges of Urdu.

The application will guide learners from absolute zero through progressively more advanced Urdu. It will begin with the alphabet and sound system, then develop reading, vocabulary, listening, grammar, sentence construction, everyday conversation, stories, formal Urdu, and optional specialised tracks such as Islamic and academic Urdu.

UrduGo will initially be built for personal use, but its foundations should be strong enough to support a public launch later. The first version should therefore remain simple to build and maintain while avoiding choices that would require a complete rewrite if more users join.

The initial application will be:

- A mobile-first responsive web app.
- Fully online, with no offline lesson support initially.
- Free to use.
- English-language in its interface and explanations.
- Available to users aged 13 and above.
- Built as one modular application rather than multiple services.
- Managed through a straightforward admin dashboard.
- Populated through manually created content or structured JSON imports.
- Focused on a complete, useful Urdu-learning journey rather than a small demonstration.

The core experience is:

> Sign in → choose a goal → follow the learning path → complete short exercises → pass section bosses → review weaknesses → track progress → continue into advanced Urdu.

---

## 2. Product Vision

### 2.1 Vision statement

UrduGo should become a complete, approachable and motivating way to learn Urdu from the alphabet to advanced fluency.

It should support learners who:

- Know no Urdu at all.
- Understand some Urdu but cannot speak confidently.
- Speak Urdu but cannot read or write it well.
- Want to understand family conversations.
- Want to improve formal, academic or Islamic Urdu.
- Want to read longer stories, speeches and advanced texts.

### 2.2 Core problem

There is no mainstream Duolingo-style Urdu course that combines:

- A structured path from absolute beginner to advanced learner.
- Urdu alphabet and connected-letter instruction.
- Roman Urdu support that gradually disappears.
- Listening and tap-to-hear pronunciation.
- Gamified lessons and section progression.
- Stories and longer reading challenges.
- Personalised review and progress analytics.
- Advanced Urdu tracks beyond basic conversation.

Many heritage speakers can communicate informally but struggle with reading, writing, grammar, formal vocabulary and longer passages. UrduGo should serve them without excluding complete beginners.

### 2.3 Product principles

1. **Start from zero, but never hold experienced learners back.**  
   Everyone can begin with the alphabet, while checkpoints allow confident learners to move forward.

2. **Learning effectiveness comes before feature quantity.**  
   The lesson engine and curriculum are more important than social features, shops or subscriptions.

3. **Lessons should feel short and achievable.**  
   Normal lessons should contain approximately 8–12 questions and take roughly 3–5 minutes.

4. **Support should gradually disappear.**  
   Roman Urdu, hints and restricted keyboards help beginners but reduce as mastery increases.

5. **Mistakes should create learning opportunities.**  
   Incorrect questions return during the same exercise and influence later review.

6. **UrduGo should feel playful, not childish.**  
   It should appeal primarily to teenagers and adults while remaining approachable for older children.

7. **Keep the first architecture simple.**  
   One application, one database, one deployed environment and one admin interface are sufficient initially.

8. **Design for future public use without overengineering today.**

---

## 3. Objectives and Success Criteria

### 3.1 Primary objectives

UrduGo should enable a learner to:

- Recognise the complete Urdu alphabet.
- Understand common letter sounds.
- Distinguish similar-looking letters.
- Understand joining and non-joining letters.
- Read simple words and progressively longer passages.
- Understand basic and intermediate spoken Urdu.
- Build sentences using learned vocabulary and grammar.
- Complete short stories and comprehension exercises.
- Progress into formal, academic and Islamic Urdu.
- See measurable improvement across reading, listening, vocabulary, grammar and comprehension.

### 3.2 Personal-use success criteria

The initial product is successful when Numan can:

- Sign in from mobile or desktop.
- Start at the alphabet or use a recommended checkpoint.
- Complete lessons without technical friction.
- Hear every relevant letter, word and sentence.
- Lose and regain lesson lives through restarting exercises.
- Read stories that match the vocabulary already learned.
- See what has been learned and what remains weak.
- Add or import new curriculum through the admin dashboard.
- Continue learning through multiple meaningful sections rather than only a demonstration unit.

### 3.3 Public-readiness success criteria

Before a wider public release, UrduGo should additionally have:

- Stable authentication and account recovery.
- GDPR-ready privacy features.
- Clear content ownership and usage rights.
- Reviewed public curriculum.
- Reliable analytics and error reporting.
- Tested database security policies.
- Monitoring and backups suitable for multiple users.
- Infrastructure upgraded beyond personal free-tier limits when necessary.

---

## 4. Target Audience

### 4.1 Primary audience

Teenagers and adults aged 13 and above who want to learn Urdu from any starting level.

### 4.2 Important learner groups

#### Complete beginners

Learners who do not speak, read or understand Urdu.

Their path begins with:

- Alphabet exposure.
- Letter sounds.
- Visual recognition.
- Roman Urdu support.
- Essential words and phrases.

#### Heritage speakers

Learners who understand or speak some Urdu but have gaps in:

- Reading.
- Writing.
- Grammar.
- Formal vocabulary.
- Listening to advanced speakers.
- Understanding longer passages.

This is an especially important learner group because UrduGo can solve a problem that many general language apps do not address well.

#### Goal-focused learners

Learners whose main objective is one of the following:

- Reading Urdu.
- Everyday conversation.
- Understanding relatives and family conversations.
- Improving existing Urdu.
- Advanced fluency.
- Islamic or academic Urdu.

The selected goal should influence recommendations, but it should never hide or permanently lock other content.

---

## 5. Product Scope

### 5.1 Included in the first complete version

- Required authentication.
- Google sign-in.
- Email one-time-code sign-in.
- Short onboarding and confidence assessment.
- Recommended starting checkpoint.
- Main learning path.
- Alphabet curriculum.
- Vocabulary, grammar, listening and reading lessons.
- All agreed exercise types.
- Three lesson lives.
- Mistake re-queuing during lessons.
- XP and daily goals.
- Streak tracking.
- Weekly leaderboard with opt-out.
- Short stories in the main path.
- Separate story library for completed stories.
- Required final boss for each major section.
- Optional practice area.
- Progress dashboard and charts.
- Normal and slow audio playback.
- On-screen Urdu keyboard.
- Basic accessibility settings.
- Admin dashboard.
- Media upload.
- JSON curriculum imports.
- Content version history.
- Learner content reporting.
- Automated curriculum and database exports.

### 5.2 Explicitly excluded initially

- Native iOS or Android application.
- Offline learning and progress synchronisation.
- Pronunciation grading.
- Learner-facing AI tutor.
- AI content generation inside the admin dashboard.
- Handwriting recognition or advanced tracing.
- Friends, messaging or social challenges.
- Paid subscription.
- Advertising.
- Gems and shop functionality.
- Full staging environment.
- Complex editorial approval workflows.
- Multiple teaching languages.

These features may be considered later without changing the core product direction.

---

## 6. Curriculum Architecture

### 6.1 Overall structure

The curriculum should use the following hierarchy:

> Learning path → track → section → unit → lesson → exercise

Supporting content includes:

- Stories.
- Checkpoints.
- Final bosses.
- Grammar cards.
- Vocabulary records.
- Media assets.
- Practice sets.

### 6.2 Shared foundation and branching tracks

All learners begin within a shared foundation. After sufficient progress, the curriculum can branch into parallel tracks.

#### Shared foundation

- Complete alphabet exposure.
- Letter sounds.
- Joining behaviour.
- Word recognition.
- Core vocabulary.
- Basic grammar.
- Essential conversations.
- Introductory listening.

#### Core progression

- Everyday Urdu.
- Independent comprehension.
- Intermediate reading.
- Natural conversation.
- Advanced fluency.

#### Optional parallel tracks

- Conversation.
- Reading and Stories.
- Formal Urdu.
- Academic Urdu.
- Islamic Urdu.
- Poetry and Literature later.

A learner can study more than one track at a time. Tracks should share vocabulary and mastery information where appropriate.

### 6.3 Alphabet strategy

The alphabet will be introduced in two layers.

#### Opening alphabet section

The first section introduces the entire Urdu alphabet so learners understand the complete writing system.

It includes:

- Every letter.
- Basic letter sound.
- Tap-to-hear audio.
- Letter-family grouping.
- Recognition exercises.
- Roman support.
- A light alphabet boss.

The goal is familiarity, not full mastery.

#### Deeper alphabet sections

Later sections revisit the alphabet in smaller groups and teach:

- Initial, middle, final and isolated forms.
- Joining and non-joining behaviour.
- Similar-looking letter distinctions.
- Common sound confusions.
- Short-vowel patterns.
- Syllable formation.
- Reading real words.

Simple words should appear as soon as the learner has enough knowledge to read them.

### 6.4 Roman Urdu strategy

Roman Urdu is a temporary learning scaffold.

#### Early course

Display:

- Urdu script.
- Preferred Roman Urdu spelling.
- English meaning.
- Audio.

#### Intermediate course

- Roman Urdu is smaller or hidden behind a hint.
- Familiar words stop displaying Roman support automatically.
- Learners can still reveal it when needed.

#### Later course

- Urdu should normally appear without Roman Urdu.
- Roman support is optional.
- Bosses and advanced readings may restrict Roman hints.

UrduGo should use one consistent beginner-friendly Roman Urdu standard while storing accepted alternative spellings for typed exercises.

### 6.5 Grammar teaching approach

Grammar should follow:

> Examples first → short explanation → active application

Grammar cards should be concise and appear only when the learner has enough examples to understand the pattern.

Topics include:

- Gender.
- Singular and plural.
- Pronouns.
- Respectful forms.
- Adjective agreement.
- Verb patterns.
- Word order.
- Possession.
- Tense and aspect.
- Formal versus conversational usage.

UrduGo should avoid long textbook-style explanations inside normal lessons.

### 6.6 Stories

Stories serve two purposes:

1. Applying learned material in context.
2. Building stamina for longer Urdu reading.

#### Main-path stories

- Required or strongly recommended within sections.
- Use mostly previously introduced vocabulary.
- Include tap-to-hear words and sentences.
- Include short comprehension questions.
- Gradually remove Roman Urdu.

#### Story library

- Contains completed stories.
- Allows rereading and replaying audio.
- Groups stories by difficulty and track.
- Shows completion and comprehension history.

### 6.7 Checkpoints

Learners can attempt the checkpoint immediately ahead of their current position.

Passing a checkpoint:

- Unlocks the next major section.
- Does not automatically mark every skipped word as mastered.
- Keeps skipped lessons available.
- Provides an initial skill estimate.

Failing a checkpoint:

- Does not punish the learner.
- Shows the main weak areas.
- Recommends relevant earlier lessons.

Very distant checkpoints remain locked to preserve meaningful progression.

### 6.8 Final bosses

Every major section ends with a required final boss.

A boss should:

- Be longer than a standard lesson.
- Mix multiple skills from the section.
- Include reading, listening, vocabulary and sentence construction.
- Reduce Roman Urdu assistance.
- Use the same three-life model.
- Allow immediate retries.
- Recommend lessons to revisit after failure.
- Unlock the next section only after completion.

### 6.9 Advanced and specialised content

Advanced content should include:

- Formal vocabulary.
- News-style Urdu.
- Speeches and lectures.
- Academic expressions.
- Islamic concepts and terminology.
- Longer stories and essays.
- Poetry and literature later.

Scholar speeches or teachings can be converted into educational modules containing:

- Short authorised or appropriately used excerpt.
- Urdu transcript.
- Vocabulary breakdown.
- Plain-English meaning.
- Sentence-by-sentence explanation.
- Listening comprehension.
- Simplified Urdu summary.
- Questions about meaning and message.

Religious and scholarly material should eventually receive qualified human review before public publication.

---

## 7. Learning Methodology

UrduGo should embed proven learning methods directly into its lesson engine.

### 7.1 Active recall

Learners should retrieve answers rather than passively reread content.

Used through:

- Recognition questions.
- Matching.
- Missing-word exercises.
- Sentence ordering.
- Listening questions.
- Short typed answers.
- Comprehension questions.

### 7.2 Spaced repetition

UrduGo should track each learner’s performance on letters, words, grammar patterns and listening items.

Weak or recently missed items return sooner. Strong items return less frequently but are not forgotten permanently.

Spaced repetition should appear in two places:

- Quietly mixed into normal learning-path lessons.
- Through the optional Practice area.

### 7.3 Interleaving

Lessons should combine:

- New content.
- Recently learned content.
- Older material.
- Related but easily confused concepts.

This prevents learners from succeeding only because a lesson repeats one predictable pattern.

### 7.4 Dual coding

Important concepts should combine multiple representations:

- Urdu script.
- Audio.
- Roman Urdu when appropriate.
- English meaning.
- Illustration when useful.

Images should be used for concrete ideas, not added to every question unnecessarily.

### 7.5 Feynman-style learning

Free-form explanation exercises are not required initially. Later advanced modules may ask learners to:

- Explain a grammar pattern simply.
- Summarise a story.
- Retell a speech in plain language.
- Explain an Urdu concept in English or simple Urdu.

This can remain ungraded initially.

### 7.6 Adaptive support

Support should respond to learner behaviour.

Examples:

- A repeatedly mastered word loses automatic Roman Urdu support.
- A struggling learner continues receiving hints.
- Frequently missed letters return in later lessons.
- Slow response and hint usage influence weak-skill indicators.

The first implementation can use transparent rules rather than complex machine learning.

---

## 8. Exercise Engine

### 8.1 Standard lesson format

- 8–12 questions.
- Approximately 3–5 minutes.
- Usually 2–4 new items or one focused concept.
- Mixed recall before completion.
- A slightly harder final question.

### 8.2 Required exercise types

#### 1. Choose the correct image

The learner sees an Urdu word or hears audio and selects the matching illustration.

#### 2. Match Urdu with English

The learner pairs Urdu words or sentences with their English meanings.

#### 3. Match Urdu with Roman Urdu

Used mainly in beginner lessons to reinforce pronunciation and script recognition.

#### 4. Arrange words into the correct sentence

The learner taps word tiles to construct a correct Urdu sentence.

Each selected word may play its audio.

#### 5. Select the missing word

The learner completes a sentence using the correct vocabulary or grammar form.

#### 6. Listen and choose what was said

The learner hears Urdu audio and selects the matching written phrase.

#### 7. Hear a word and select its meaning

The learner hears an Urdu word and chooses its English meaning or matching image.

#### 8. Identify the correct letter or sound

Used heavily in alphabet sections for sound recognition and letter-family distinctions.

#### 9. Type a short answer

The learner types a short word or phrase using:

- Device keyboard.
- UrduGo’s on-screen Urdu keyboard.
- Restricted beginner keyboard when appropriate.

Answer checking should accept harmless alternatives, spacing differences and configured Roman Urdu variants.

#### 10. Read a passage and answer comprehension questions

Used for stories, intermediate lessons, checkpoints and bosses.

### 8.3 Lesson lives

Every lesson attempt begins with **three lives**.

Rules:

- One incorrect answer removes one life.
- An incorrect question is reinserted later in the same exercise.
- The learner must eventually answer all required items correctly.
- At zero lives, the exercise ends.
- The learner may restart immediately with three lives.
- Overall completed progress is never removed.
- There is no waiting timer, heart shop or account-wide heart balance.

### 8.4 Feedback

Correct-answer feedback should include:

- Positive sound.
- Short animation.
- Correct meaning or explanation when useful.

Incorrect-answer feedback should include:

- Clear indication of the mistake.
- Correct answer.
- Brief explanation where relevant.
- Remaining-life indicator.

Feedback must not rely only on green and red colours.

### 8.5 Audio behaviour

- Tapping a vocabulary card plays audio.
- Selecting a word tile may play the word.
- Letters, words and phrases can be replayed.
- Relevant content includes normal-speed and slow-speed playback.
- Slow audio should ideally be a reviewed slower rendition rather than heavily distorted playback.
- Essential audio must also have visible text or transcripts for accessibility.

---

## 9. Core User Journeys

### 9.1 Authentication

Authentication is required before learning begins.

Supported methods:

- Google sign-in.
- Email one-time code.

Traditional passwords are not needed initially.

### 9.2 Onboarding

Onboarding should remain short.

#### Step 1: Account

The learner signs in.

#### Step 2: Confidence question

Example options:

- I am completely new.
- I understand a little.
- I can speak basic Urdu.
- I speak comfortably but want to improve reading.
- I can already read some Urdu.

#### Step 3: Learning goal

Examples:

- Learn to read Urdu.
- Speak in everyday situations.
- Improve my existing Urdu.
- Understand family conversations.
- Reach advanced fluency.
- Study Islamic or academic Urdu.

#### Step 4: Recommendation

UrduGo recommends either:

- Beginning with the alphabet.
- Attempting the next suitable checkpoint.

The learner makes the final choice.

### 9.3 Home and learning path

The main home screen should show:

- Current section and unit.
- Vertical lesson path.
- Locked, active and completed states.
- Daily goal progress.
- Current streak.
- XP.
- Quick access to Practice and Progress.
- Markhor guidance.

### 9.4 Lesson attempt

1. Learner opens an unlocked lesson.
2. Lesson starts with three lives.
3. Questions are presented one at a time.
4. Wrong questions return later.
5. Lesson ends successfully only after all requirements are completed.
6. XP and mastery data are saved.
7. Next lesson may unlock.
8. Completion screen summarises accuracy, mistakes and XP.

### 9.5 Practice

The Practice area remains lightweight.

Initial practice modes:

- Review mistakes.
- Weak words and letters.
- General practice using completed material.

Practice:

- Uses the normal short-lesson format.
- Awards less XP than new-path lessons.
- Counts toward the daily goal.
- Does not unlock new content directly.

### 9.6 Stories

Learners encounter stories inside the main path and can later reopen completed stories from the library.

### 9.7 Progress dashboard

The learner sees:

- Overall path completion.
- Current section.
- XP and streak.
- Study-time trend.
- Accuracy trend.
- Skill breakdown.
- Weak and mastered items.
- Progress by track.

### 9.8 Content reporting

Every question should have a discreet report action.

Report categories:

- Incorrect Urdu or translation.
- Incorrect Roman Urdu.
- Audio issue.
- Unclear question or answer.
- Incorrect image.
- Technical problem.

---

## 10. Gamification

### 10.1 XP

XP is awarded for:

- Completing a new lesson.
- Completing practice.
- Completing a story.
- Passing a checkpoint.
- Defeating a section boss.
- Maintaining consistency milestones.

New learning should award more XP than repeatedly farming easy content.

### 10.2 Daily goals

Learners choose an approximate daily target such as:

- 5 minutes.
- 10 minutes.
- 15 minutes.

Any meaningful completed learning activity can contribute.

### 10.3 Streaks

A streak is maintained by reaching the daily goal.

The first version does not require notifications. Streak visibility and encouragement remain inside UrduGo.

### 10.4 Achievements

Examples:

- First lesson.
- First story.
- Alphabet explorer.
- Seven-day streak.
- First perfect lesson.
- First boss completed.
- 100 words encountered.
- First advanced module.

### 10.5 Leaderboard

The first version may include a simple weekly XP leaderboard.

Rules:

- Participation is optional.
- Profile visibility is limited to display name, avatar and XP.
- Email and learning details are never public.
- Users can opt out.
- Competition remains secondary to genuine progress.

### 10.6 Future gems and shop

The data model may reserve space for a future currency, but no shop is required initially.

Possible future uses:

- Cosmetic profile themes.
- Markhor outfits.
- Streak protection.
- Optional hints.

Essential learning content must not depend on gems.

---

## 11. Progress and Analytics

### 11.1 Learner skill areas

UrduGo should calculate motivational indicators for:

- Reading.
- Listening.
- Vocabulary.
- Grammar.
- Comprehension.

These are progress indicators, not official fluency certificates.

### 11.2 Radar chart

A radar chart can show relative strengths across the major skill areas.

The learner can select a skill to see:

- Recent accuracy.
- Completed exercise count.
- Hint usage.
- Common mistakes.
- Improvement over time.

### 11.3 Other useful visualisations

- Accuracy over time.
- XP by week.
- Study minutes by day.
- Section completion.
- Vocabulary mastery distribution.
- Track progress.

### 11.4 Scoring inputs

Skill indicators may consider:

- Recent-answer accuracy.
- Item difficulty.
- Response time.
- Hint usage.
- Roman Urdu dependence.
- Repeated mistakes.
- Spaced-repetition success.
- Story comprehension.

The model should start with understandable weighted rules rather than complex AI.

### 11.5 Admin analytics

The admin dashboard should show simple operational metrics:

- Lesson completion rate.
- Question error rate.
- Lessons where users lose all lives frequently.
- Average lesson duration.
- Hint and Roman Urdu usage.
- Story and boss completion.
- Content reports.

For personal use, this can remain simple and expand only if UrduGo becomes public.

---

## 12. User Interface and Visual Design

### 12.1 Design direction

UrduGo should use Duolingo as a reference for successful learning interaction patterns while maintaining an original visual identity.

Use:

- Rounded components.
- Large mobile tap targets.
- Clear primary actions.
- Vertical lesson path.
- Playful but restrained animations.
- Strong completion feedback.
- Friendly empty and error states.

Avoid copying protected brand assets, exact layouts, mascot design or distinctive visual artwork.

### 12.2 Brand identity

- **Name:** UrduGo.
- **Primary colour:** Darker Pakistan-inspired green.
- **Supporting colours:** White, light green and neutral shades.
- **Achievement accent:** Gold used sparingly.
- **Mascot:** Original friendly Markhor.

### 12.3 Markhor mascot

The Markhor can:

- Welcome learners.
- Explain onboarding.
- Celebrate answers and milestones.
- React to lost lives.
- Introduce stories and bosses.
- Encourage streaks.

Create a reusable set of expressions and poses rather than generating a new image for every screen.

### 12.4 Urdu typography

Use a mixed approach:

- Clear Naskh-style or learning-friendly font for alphabet instruction.
- Gradual introduction of Nastaliq.
- Nastaliq as the main style for normal stories and advanced reading.
- Optional font preference later.

The interface must properly support right-to-left Urdu while keeping English and Roman Urdu readable.

### 12.5 Illustration strategy

- Use a controlled original cartoon style.
- Generate illustration assets externally in batches.
- Review and store them permanently.
- Reuse assets across multiple exercises.
- Prioritise images for people, animals, objects, food and actions.
- Use icons or text-only questions where illustrations provide little value.

A reusable library of approximately 100–200 illustrations is a sensible initial target, not a strict requirement.

### 12.6 Accessibility foundations

Include:

- Adjustable Urdu text size.
- Strong contrast.
- Visible focus indicators.
- Keyboard navigation on desktop.
- Screen-reader labels.
- Reduced-motion preference.
- Large touch targets.
- Audio transcripts.
- Feedback beyond colour alone.

---

## 13. Admin Dashboard

### 13.1 Initial philosophy

The admin experience should remain simple.

> Create → edit → save → publish

No complex mandatory approval ceremony is needed for the personal version.

### 13.2 Initial admin capabilities

- Create sections.
- Create units.
- Create lessons.
- Add and reorder exercises.
- Create stories.
- Create checkpoints.
- Create final bosses.
- Add Urdu text.
- Add Roman Urdu.
- Add English meanings.
- Configure accepted answer alternatives.
- Upload images and audio.
- Set XP and difficulty.
- Preview learner experience.
- Publish or unpublish content.
- Edit or delete content.
- Review learner reports.

### 13.3 Roles

The initial application may use one full administrator account.

The data model should remain compatible with future roles:

- Administrator.
- Content editor.
- Reviewer.

These roles do not need to add friction until multiple people actually manage the curriculum.

### 13.4 Curriculum imports

The first version supports JSON imports.

Two import modes:

#### Bulk section import

May create:

- Section.
- Units.
- Lessons.
- Exercises.
- Answer options.
- Stories.
- Checkpoint.
- Boss.

#### Single-lesson import

Adds or updates one lesson without replacing the surrounding curriculum.

Import flow:

> Upload JSON → basic validation → preview → import as draft → publish when ready

Validation should only catch necessary structural issues, such as:

- Missing required fields.
- Missing correct answer.
- Invalid exercise type.
- Broken hierarchy.
- Duplicate order within the same parent.

### 13.5 Content versioning

Published curriculum items should retain version history.

Each version stores:

- Timestamp.
- Editor.
- Previous content snapshot.
- Change summary when available.

An admin can preview and restore a previous version.

Learner completion history remains separate so content rollback does not erase progress.

### 13.6 Media management

The admin dashboard should upload files to managed object storage.

Suggested media categories:

- Lesson audio.
- Illustrations.
- Story media.
- Markhor assets.
- Avatars.
- Curriculum imports.

The database stores media records and references rather than large file binaries.

---

## 14. Conceptual Data Model

The following is a conceptual model, not an implementation schema.

### 14.1 Identity and profiles

#### User

- Authentication identity.
- Email.
- Created date.
- Account state.

#### Learner profile

- Display name.
- Avatar.
- Age confirmation.
- Goal.
- Confidence level.
- Selected daily goal.
- Leaderboard preference.
- Accessibility preferences.

#### Admin role

- User.
- Role type.
- Permissions.

### 14.2 Curriculum

#### Track

Examples: Core, Conversation, Reading, Islamic Urdu.

#### Section

- Title.
- Description.
- Order.
- Unlock requirements.
- Boss reference.

#### Unit

- Parent section.
- Title.
- Description.
- Order.

#### Lesson

- Parent unit.
- Title.
- Lesson type.
- Difficulty.
- XP reward.
- Order.
- Publication state.
- Current content version.

#### Exercise

- Parent lesson.
- Exercise type.
- Prompt.
- Instructions.
- Order.
- Difficulty.
- Hint configuration.

#### Answer option

- Exercise.
- Urdu text.
- Roman Urdu.
- English meaning.
- Correct state.
- Image.
- Normal audio.
- Slow audio.

#### Vocabulary item

- Urdu script.
- Preferred Roman Urdu.
- Accepted alternatives.
- English meaning.
- Part of speech.
- Difficulty.
- Media.
- Related grammar or tags.

#### Grammar concept

- Name.
- Short explanation.
- Examples.
- Difficulty.

#### Story

- Section or track.
- Title.
- Difficulty.
- Paragraphs or segments.
- Audio.
- Comprehension exercises.

#### Checkpoint

- Section relationship.
- Covered concepts.
- Passing rule.

#### Boss

- Section relationship.
- Mixed exercise set.
- Passing rule.

#### Content version

- Item type and item identifier.
- Version number.
- Snapshot.
- Created by.
- Created date.

#### Media asset

- Storage location.
- Type.
- File size.
- Duration or dimensions.
- Alt text or transcript.
- Usage references.

### 14.3 Learning progress

#### Section progress

- Learner.
- Section.
- State.
- Completion date.

#### Lesson progress

- Learner.
- Lesson.
- Best score.
- Completion count.
- First and latest completion.

#### Lesson attempt

- Learner.
- Lesson.
- Start and end.
- Lives lost.
- Result.
- XP earned.

#### Answer event

- Attempt.
- Exercise.
- Selected or typed answer.
- Correct state.
- Response time.
- Hint used.
- Roman support used.

#### Item mastery

- Learner.
- Vocabulary, letter, grammar or listening item.
- Current mastery score.
- Last reviewed.
- Next review priority.
- Success and failure history.

#### Story progress

- Learner.
- Story.
- Completion.
- Comprehension result.

#### Checkpoint and boss attempt

- Learner.
- Assessment.
- Result.
- Weak-area summary.

### 14.4 Gamification

#### XP event

- Learner.
- Source.
- Amount.
- Date.

#### Streak record

- Learner.
- Current streak.
- Best streak.
- Last qualifying date.

#### Daily goal record

- Learner.
- Date.
- Target.
- Progress.
- Completed state.

#### Achievement

- Definition.
- Unlock rule.

#### User achievement

- Learner.
- Achievement.
- Unlock date.

#### Leaderboard entry

Can be derived from weekly XP rather than maintained as a separate permanent truth.

### 14.5 Operations

#### Content report

- Learner.
- Content reference.
- Category.
- Comment.
- Status.
- Resolution.

#### Import record

- File.
- Import type.
- Result.
- Created items.
- Errors.

#### Backup/export record

- Export type.
- Date.
- Storage location.
- Completion state.

---

## 15. Recommended Technical Architecture

### 15.1 Architecture style

Use a **modular monolith**.

This means:

- One codebase.
- One deployed web application.
- Learner and admin experiences in the same project.
- Shared authentication and database.
- Internal modules separated by business domain.
- No microservices initially.

Suggested conceptual modules:

- Authentication.
- Learner profile.
- Curriculum.
- Lesson engine.
- Progress and mastery.
- Gamification.
- Stories and assessments.
- Analytics.
- Media.
- Administration.
- Reporting and privacy.

### 15.2 Frontend and application framework

**Recommendation: Next.js with React and TypeScript.**

Why it fits:

- Strong support for responsive web applications.
- Suitable for learner and admin interfaces in one project.
- Supports server-side application logic and routes.
- Can provide installable PWA behaviour later without requiring a native rewrite.
- Familiar ecosystem for a solo developer.

### 15.3 Styling and interface components

Recommended approach:

- Utility-first CSS.
- Accessible reusable component primitives.
- Custom UrduGo design system.
- Dedicated right-to-left layout utilities.
- Responsive design tokens.

Avoid making the design permanently dependent on copied Duolingo components.

### 15.4 Database

**Recommendation: PostgreSQL through Supabase.**

Reasons:

- The curriculum is relational and highly structured.
- PostgreSQL fits users, lessons, attempts, answers, progress and content versions.
- Flexible JSON fields can be used selectively for import snapshots or exercise-specific configuration.
- Supabase offers a practical managed database for the free personal phase.

### 15.5 Authentication

**Recommendation: Supabase Auth.**

Initial methods:

- Google OAuth.
- Email one-time password.

### 15.6 Media storage

**Recommendation: Supabase Storage initially.**

Store:

- Audio.
- Illustrations.
- Stories.
- Markhor assets.
- Avatars.
- Import and export files.

### 15.7 Hosting

**Recommendation: Vercel for the personal web deployment.**

The architecture should remain portable enough to move later if public scale, commercial usage or costs require another hosting provider.

### 15.8 Charts

Use a lightweight React-compatible charting library for:

- Radar chart.
- Line charts.
- Progress bars.
- Weekly activity.

Charts must remain readable on small mobile screens and accessible without relying solely on visual shape.

### 15.9 Audio

- Generate or record audio externally.
- Upload approved normal and slow variants.
- Use compressed web-friendly formats.
- Preload only the current or immediately upcoming question audio.
- Cache during the active online session where useful, without promising offline availability.

### 15.10 Curriculum content generation

AI is not built into UrduGo initially.

Workflow:

1. Generate curriculum externally using ChatGPT or another tool.
2. Review and structure the content.
3. Import JSON or create it through the admin dashboard.
4. Upload media.
5. Publish.

Learners do not interact with AI.

---

## 16. Security and GDPR

### 16.1 Core security approach

- Use managed authentication.
- Enforce database row-level security.
- Restrict learners to their own private progress.
- Restrict admin routes and actions.
- Validate all imported content.
- Validate file types and sizes.
- Avoid exposing privileged database credentials in the browser.
- Use secure HTTPS connections.
- Record sensitive admin actions where practical.

### 16.2 Data minimisation

Collect only what UrduGo requires:

- Email or authentication identity.
- Display name.
- Avatar.
- Learning preferences.
- Learning events and progress.
- Optional leaderboard participation.

Do not collect unnecessary addresses, phone numbers, precise location or demographic profiles.

### 16.3 Learner privacy controls

Users should be able to:

- View and edit profile data.
- Download a copy of their data.
- Delete their account and learning history.
- Opt out of the leaderboard.

### 16.4 Age

The initial product is 13+.

Signup should include age confirmation. Requirements for public use by minors should be reviewed before broader international launch.

### 16.5 GDPR readiness

Before public launch, prepare:

- Privacy policy.
- Cookie explanation if non-essential cookies are ever used.
- Data retention policy.
- Processor list and agreements.
- Data export and erasure process.
- Security incident process.

The personal version should still follow privacy-by-design principles from the beginning.

---

## 17. Backup and Recovery

### 17.1 Required backups

Back up:

- Curriculum.
- Content versions.
- Learner progress.
- Reports.
- Admin roles.
- Media manifest and storage references.

### 17.2 Initial backup model

- Daily database export where technically practical within the selected free setup.
- Weekly full curriculum JSON export.
- Automatic export before or after a large curriculum import.
- Several historical copies retained.

### 17.3 Media backups

Database backups may not automatically include the actual media files. Maintain:

- Media manifest.
- Original source assets locally or in a separate backup location.
- Clear stable file naming.

### 17.4 Environments

Initial setup:

- Local development environment.
- One online production environment.

No separate online staging environment is needed initially.

Large imports should be previewed locally or through the built-in import preview before publication.

---

## 18. Development Phases

The phases describe development order, not limits on the final amount of curriculum.

### Phase 1 — Product foundation

Deliver:

- UrduGo brand basics.
- Markhor concept.
- Dark-green design system.
- Mobile-first shell.
- Authentication.
- Learner profile and onboarding.
- Basic admin access.
- Core curriculum hierarchy.

### Phase 2 — First polished vertical slice

Build one complete end-to-end foundation section containing:

- Alphabet content.
- Several exercise types.
- Three-life lesson logic.
- Mistake re-queuing.
- Audio playback.
- Roman Urdu support.
- Urdu keyboard.
- Short story.
- Checkpoint.
- Final boss.
- XP and progress saving.

This validates the complete learning loop before hundreds of lessons are imported.

### Phase 3 — Complete lesson engine

Add every agreed exercise type:

- Image selection.
- Urdu–English matching.
- Urdu–Roman matching.
- Sentence ordering.
- Missing word.
- Listening selection.
- Audio meaning selection.
- Letter and sound recognition.
- Short typed answer.
- Reading comprehension.

Also add:

- Normal and slow audio.
- Adaptive hint behaviour.
- Completion screen.
- Lesson replay.

### Phase 4 — Learning path and assessments

Add:

- Multiple sections and units.
- Unlock rules.
- Checkpoints.
- Required section bosses.
- Story library.
- Parallel tracks.

### Phase 5 — Admin and curriculum operations

Add:

- Full content forms.
- Exercise builder.
- Media upload.
- JSON bulk imports.
- JSON single-lesson imports.
- Version history.
- Content reports.
- Backup exports.

### Phase 6 — Gamification and practice

Add:

- XP.
- Daily goal.
- Streak.
- Achievements.
- Practice modes.
- Weekly leaderboard.

### Phase 7 — Analytics and progress

Add:

- Skill mastery model.
- Radar chart.
- Accuracy and study trends.
- Weak and mastered items.
- Track progress.
- Basic admin analytics.

### Phase 8 — Broad curriculum population

Populate the application with a substantial usable journey:

- Complete alphabet and script foundations.
- Everyday vocabulary and grammar.
- Conversation.
- Reading and listening.
- Intermediate content.
- Stories.
- Formal Urdu introduction.
- Islamic and academic starter tracks.
- Section checkpoints and bosses.

### Phase 9 — Personal polish

- Fix content issues found during real learning.
- Improve performance.
- Refine difficulty.
- Expand stories.
- Improve media consistency.
- Strengthen backups.

### Phase 10 — Optional public-readiness work

Only when demand exists:

- Upgrade infrastructure.
- Review public curriculum.
- Add production monitoring.
- Formalise GDPR documents.
- Improve anti-cheating.
- Add support workflows.
- Test at multi-user scale.

---

## 19. Target Curriculum for the First Broad Usable Release

UrduGo should not launch as only a tiny alphabet demo. The target is a broad learning journey that feels genuinely usable.

A practical target range is:

- 8–12 major sections.
- Approximately 50–80 units.
- Approximately 250–400 short lessons.
- 25–40 stories.
- One checkpoint and one boss for each major section where appropriate.
- Several advanced starter modules.

These are planning targets, not fixed contractual numbers. Content quality and progression matter more than hitting an exact count.

### Suggested major sections

#### Section 1 — Meet the Urdu Alphabet

- Full alphabet exposure.
- Basic sounds.
- Letter families.
- Recognition boss.

#### Section 2 — Letters in Detail

- Similar letters.
- Joining behaviour.
- Position forms.
- Early words.

#### Section 3 — Reading Foundations

- Syllables.
- Short vowels.
- Common word patterns.
- Essential nouns.

#### Section 4 — People and Everyday Objects

- Man, woman, boy, girl.
- Family.
- Home objects.
- Animals.
- Food.

#### Section 5 — Greetings and Introductions

- Name.
- Origin.
- Well-being.
- Polite phrases.
- Basic questions.

#### Section 6 — Actions and Simple Sentences

- Common verbs.
- Word order.
- Gender agreement.
- Present and habitual forms.

#### Section 7 — Everyday Conversation

- Family interactions.
- Shopping.
- Food.
- Travel.
- Time and routine.

#### Section 8 — Independent Reading and Listening

- Longer conversations.
- Messages.
- Short articles.
- Longer stories.
- Reduced Roman Urdu.

#### Section 9 — Intermediate Urdu

- More grammar.
- Natural listening.
- Formal versus conversational wording.
- Paragraph comprehension.

#### Section 10 — Advanced and Specialised Urdu

- Academic introduction.
- Islamic vocabulary introduction.
- Speeches.
- Formal passages.
- Advanced reading tracks.

Additional tracks can extend indefinitely after this core journey.

---

## 20. Potential Challenges and Responses

### 20.1 Curriculum volume

**Challenge:** Creating hundreds of coherent lessons is a larger task than building many of the screens.

**Response:**

- Build one polished vertical slice first.
- Use strict curriculum templates.
- Generate external content in batches.
- Reuse vocabulary, media and exercise patterns.
- Expand section by section.

### 20.2 Urdu accuracy

**Challenge:** AI-generated Urdu, Romanisation and translations may contain convincing mistakes.

**Response:**

- Keep content editable.
- Use version history.
- Add content reporting.
- Review public-facing advanced and religious material before public launch.

### 20.3 Urdu typography and RTL

**Challenge:** Mixed Urdu and English layouts can break visually, especially with Nastaliq.

**Response:**

- Treat RTL support as a foundation.
- Test every reusable component with Urdu.
- Use generous line height and text sizing.
- Use different fonts for early instruction and natural reading.

### 20.4 Audio consistency

**Challenge:** AI voices may pronounce some words unnaturally.

**Response:**

- Generate externally.
- Review important clips.
- Store approved recordings.
- Support replacement without editing code.
- Use normal and slow variants.

### 20.5 Free-tier limitations

**Challenge:** Storage, database size or free hosting limits may eventually be exceeded.

**Response:**

- Optimise media.
- Keep infrastructure portable.
- Stay free while personal.
- Upgrade only when public demand justifies cost.

### 20.6 Progress after content changes

**Challenge:** A lesson may be updated after a learner completes it.

**Response:**

- Separate learner completion from lesson versions.
- Keep version history.
- Only require re-completion when a major curriculum change explicitly demands it.

### 20.7 Difficulty balancing

**Challenge:** Exercises may be too easy, too hard or repetitive.

**Response:**

- Track error rate, lives lost and completion time.
- Adjust content based on real use.
- Mix old and new items.
- Use bosses as broader mastery checks.

### 20.8 Public scale and cheating

**Challenge:** Weekly XP could be manipulated if UrduGo becomes public.

**Response:**

- Ignore complex anti-cheating during personal use.
- Validate server-side XP rules.
- Add rate and repetition controls only before public scale.

---

## 21. Future Expansion

Potential later additions include:

- Native iOS and Android apps.
- Offline downloaded lessons.
- Pronunciation scoring.
- Speaking conversations.
- Handwriting and tracing.
- Full Urdu composition exercises.
- AI learner tutor.
- AI generation inside the admin dashboard.
- Gems and cosmetic shop.
- Friends and social challenges.
- Push notifications.
- Additional teaching languages.
- Public teacher and scholar contributions.
- Certificates or proficiency levels.
- Poetry and literature collections.
- Full lecture and speech modules.
- Public API or content partnerships.

These should only be added when the core learning experience is stable and useful.

---

## 22. Definition of the First Truly Usable UrduGo

UrduGo is considered genuinely usable—not merely a prototype—when:

- Authentication and onboarding work smoothly.
- The learner can start from zero or attempt a recommended checkpoint.
- The learning path contains multiple meaningful sections.
- Every agreed exercise type works reliably.
- Lessons use three lives and reintroduce mistakes.
- Urdu audio works at normal and slow speed.
- Roman Urdu gradually reduces.
- The on-screen Urdu keyboard works.
- Stories and bosses are integrated into progression.
- XP, daily goals and streaks are saved.
- Practice and progress dashboards work.
- The admin can create, import, edit and publish curriculum.
- Images and audio can be uploaded without code changes.
- Curriculum and progress can be exported and backed up.
- The application provides enough content to continue beyond the alphabet into everyday and intermediate Urdu.

---

## 23. Final Recommendation

Build UrduGo as a **mobile-first Next.js modular monolith backed by Supabase**, beginning with one polished end-to-end alphabet foundation section.

Use that first section to validate the complete lesson system. Then populate the same architecture with the broad curriculum required for a genuinely useful personal learning product.

The biggest product risk is not the web framework. It is maintaining a coherent learning curve across hundreds of exercises. The curriculum structure, reusable content model, lesson engine and progress system should therefore receive more attention than secondary features.

UrduGo should feel familiar enough that a Duolingo user immediately understands it, but distinct through:

- Urdu-specific teaching design.
- Pakistan-inspired dark-green identity.
- Original Markhor mascot.
- Mixed Urdu typography.
- Heritage-speaker support.
- Advanced Islamic and academic learning paths.

The correct initial strategy is:

> Keep the application technically simple, make the learning system deep, and expand content continuously without rebuilding the product.

---

## 24. Technical Reference Notes

The recommendations in this blueprint align with the official documentation for:

- Next.js Progressive Web Applications: https://nextjs.org/docs/app/guides/progressive-web-apps
- Supabase authentication: https://supabase.com/docs/guides/auth
- Supabase passwordless email authentication: https://supabase.com/docs/guides/auth/auth-email-passwordless
- Supabase Google authentication: https://supabase.com/docs/guides/auth/social-login/auth-google
- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase Storage and access control: https://supabase.com/docs/guides/storage

Free-tier limits and provider pricing can change. Confirm current terms before a public or commercial launch.
