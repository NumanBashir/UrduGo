# UrduGo Project Roadmap

This roadmap converts `masterplan.md` into small, reviewable delivery steps.

## Working agreement

- We complete one numbered step at a time unless two steps are explicitly approved together.
- Every step ends with proportionate checks, a short change summary, and a review point.
- We do not begin the next step until the current result is accepted.
- Database changes use migrations; important behavior is covered by tests as it is added.
- Curriculum is released one unit at a time, not as one enormous content dump.
- The initial target is the complete personal web version. Public-readiness work is a later gate.

## Phase 0 — Confirm the build contract

1. Turn the masterplan into a short list of non-negotiable v1 requirements.
2. Record explicitly deferred features: native apps, offline mode, pronunciation grading, AI tutor, handwriting, payments, ads, friends, and messaging.
3. Define measurable acceptance criteria for the first alphabet vertical slice.
4. Define measurable acceptance criteria for the complete personal release.
5. Create the project backlog and mark every roadmap step as pending, active, accepted, or blocked.

**Phase gate:** Scope, first-slice definition, and release definition are approved.

## Phase 1 — Create the application foundation

6. Scaffold a Next.js application with React, TypeScript, the App Router, and a `src` directory.
7. Add utility-first styling and establish the base CSS structure.
8. Add formatting, linting, type-checking, and unit-test commands.
9. Add a minimal browser end-to-end test setup.
10. Establish feature-oriented folders for learner, curriculum, lessons, progress, gamification, admin, and shared UI.
11. Add environment-variable validation and a safe `.env.example` with no secrets.
12. Create basic learner, authentication, onboarding, and admin route groups.
13. Add a simple global error page, not-found page, and loading states.
14. Add a continuous-integration check for linting, types, tests, and production builds.
15. Deploy the empty application shell to a private Vercel preview.

**Phase gate:** The blank application works locally and at a preview URL, and all checks pass.

## Phase 2 — Build the visual and accessibility foundations

16. Define UrduGo color, spacing, radius, typography, shadow, and motion tokens.
17. Add the dark-green mobile-first application background and responsive page container.
18. Install and verify learning-friendly Urdu Naskh and Nastaliq fonts with suitable fallbacks.
19. Add shared left-to-right, right-to-left, and mixed-language text utilities.
20. Build accessible Button, IconButton, Card, Input, Dialog, Progress, and Feedback components.
21. Build the responsive learner shell and bottom navigation.
22. Build the responsive admin shell and navigation.
23. Add visible focus states, large touch targets, and non-color-only success/error states.
24. Add reduced-motion and adjustable Urdu text-size preferences.
25. Add a temporary original Markhor placeholder and reserve reusable mascot states.
26. Create a component showcase page that tests English, Urdu, Roman Urdu, RTL, long text, and small screens.

**Phase gate:** The design primitives are approved on phone and desktop before feature screens multiply.

## Phase 3 — Establish Supabase and database safety

27. Create the Supabase project and document local/hosted environment setup.
28. Connect server-side and browser-side Supabase clients safely.
29. Set up versioned SQL migrations and generated TypeScript database types.
30. Create core identity tables for learner profiles, preferences, and future admin roles.
31. Create initial curriculum tables for tracks, sections, units, and lessons.
32. Create migration-level timestamps, ordering rules, and publication-state constraints.
33. Add automatic learner-profile creation after first authentication.
34. Add initial row-level security so learners can only access their own private records.
35. Add admin authorization policies that do not rely on a hidden client-side button.
36. Create private/public storage buckets and baseline media access policies.
37. Add deterministic seed data for one admin and a tiny unpublished curriculum tree.
38. Test anonymous, learner, and admin permissions against the policies.

**Phase gate:** The database can be rebuilt from migrations, and its baseline security tests pass.

## Phase 4 — Implement authentication

39. Build the sign-in screen and explain the two supported methods clearly.
40. Implement email one-time-code sign-in.
41. Implement Google sign-in.
42. Implement OAuth/OTP callbacks and safe post-login redirects.
43. Add protected learner routes and protected admin routes.
44. Add session refresh, sign-out, expired-link, and authentication error handling.
45. Add the basic profile screen with display name and avatar placeholder.
46. Add 13+ age confirmation and persist it to the profile.
47. Verify authentication flows on mobile and desktop browsers.

**Phase gate:** A learner can sign in, remain signed in, sign out, and cannot access another learner's data or admin pages.

## Phase 5 — Implement onboarding

48. Build the confidence-level question.
49. Build the learning-goal question.
50. Build the 5-, 10-, and 15-minute daily-goal question.
51. Add the transparent rule that recommends alphabet study or a checkpoint.
52. Build the recommendation screen while leaving the final choice to the learner.
53. Persist onboarding progress after every answer.
54. Resume incomplete onboarding at the correct step.
55. Redirect completed learners to Home and allow later preference edits.

**Phase gate:** A new account completes onboarding once, receives a sensible recommendation, and can safely resume after interruption.

## Phase 6 — Complete the curriculum data model

56. Add exercise and answer-option records with type-specific configuration.
57. Add vocabulary items, accepted alternatives, tags, and lesson associations.
58. Add letters/sounds and grammar-concept records with example associations.
59. Add stories, story segments, and comprehension-question records.
60. Add checkpoint and boss definitions with coverage and passing rules.
61. Add media-asset records for image, normal audio, slow audio, transcript, and alt text.
62. Add lesson-to-skill mappings for reading, listening, vocabulary, grammar, and comprehension.
63. Add content versions without coupling versions to learner completion records.
64. Add schema constraints for valid order, required answers, hierarchy, and publication state.
65. Define the canonical JSON format for sections and individual lessons.
66. Create a small valid and invalid JSON fixture set for later import tests.

**Phase gate:** The model can represent every agreed exercise, story, assessment, and media requirement without schema shortcuts.

## Phase 7 — Build the first polished vertical slice

67. Seed a tiny Section 1 path with one unit, a few lessons, one story, one checkpoint, and one boss.
68. Build the Home summary with current position, streak/XP placeholders, and quick links.
69. Build the vertical learning path with locked, active, and completed visual states.
70. Build the lesson-introduction screen with goals, XP, and expected duration.
71. Create a server-authoritative lesson attempt with three lives.
72. Build the question runner and progress indicator.
73. Add correct/incorrect checking and clear feedback.
74. Remove one life on an incorrect answer.
75. Reinsert missed questions later in the same attempt.
76. End the attempt at zero lives and allow an immediate clean restart.
77. Add the first letter/sound recognition exercise.
78. Add the first Urdu-to-English choice exercise.
79. Add the first Urdu-to-Roman matching exercise.
80. Add normal audio replay and visible transcripts.
81. Add Roman Urdu display and reveal behavior for beginner content.
82. Save answer events, completion, accuracy, lives lost, and elapsed time.
83. Award server-validated XP and unlock the next lesson.
84. Build the lesson completion summary and replay action.
85. Build the first short story experience.
86. Build the first checkpoint attempt and recommendation result.
87. Build the first required boss and next-section unlock.
88. Add one browser test covering sign-in state through boss completion.

**Phase gate:** The complete alphabet learning loop is tested by the user on a phone before the engine is expanded.

## Phase 8 — Finish the exercise engine

89. Extract a typed, reusable exercise-renderer contract from the vertical slice.
90. Add choose-the-correct-image exercises.
91. Add general Urdu-to-English matching exercises.
92. Add sentence-ordering exercises with RTL tile behavior and optional word audio.
93. Add select-the-missing-word exercises.
94. Add listen-and-choose-what-was-said exercises.
95. Add hear-a-word-and-select-its-meaning exercises.
96. Add short typed-answer exercises.
97. Normalize harmless spacing, punctuation, Unicode, and configured accepted alternatives.
98. Build the full on-screen Urdu keyboard.
99. Add a restricted beginner keyboard configuration.
100. Add passage-reading and comprehension exercises.
101. Add reviewed normal/slow audio controls without distorted time stretching.
102. Add hints and record hint and Roman-support usage.
103. Add rule-based reduction of Roman support for repeatedly mastered material.
104. Add the harder final-question behavior for normal lessons.
105. Add question-level content reporting.
106. Add keyboard, screen-reader, reduced-motion, and small-screen tests for every renderer.

**Phase gate:** All ten exercise types work consistently with lives, re-queuing, feedback, audio, reporting, and accessibility.

## Phase 9 — Complete learning-path progression

107. Add multiple units and sections to the path query and UI.
108. Implement prerequisite and unlock rules on the server.
109. Allow only the checkpoint immediately ahead of the learner.
110. Ensure checkpoint passing unlocks content without falsely mastering skipped items.
111. Show checkpoint failure weak areas and recommended lessons.
112. Generalize bosses to mixed skills and section-specific passing rules.
113. Add track records and allow multiple active tracks.
114. Share item mastery across tracks where the underlying content is identical.
115. Build the completed-story library with difficulty and track filters.
116. Add story rereading, audio replay, and comprehension history.

**Phase gate:** Progression, skipping, tracks, stories, and bosses behave correctly without corrupting mastery.

## Phase 10 — Build mastery and practice

117. Define a simple documented mastery score for letters, words, grammar, and listening items.
118. Update mastery from correctness, recency, response time, hints, and Roman support.
119. Calculate an understandable next-review priority rather than opaque machine learning.
120. Interleave new, recent, weak, and older material in generated lesson sessions.
121. Build Review Mistakes practice.
122. Build Weak Words and Letters practice.
123. Build General Practice from completed material.
124. Award reduced, server-validated XP for practice.
125. Count meaningful practice toward the daily goal without unlocking new path content.
126. Add deterministic tests for mastery changes and review ordering.

**Phase gate:** Practice selects appropriate material, and mastery changes can be explained and tested.

## Phase 11 — Build curriculum administration

127. Build the admin overview and curriculum tree.
128. Add track, section, and unit create/edit/reorder/publish controls.
129. Add lesson create/edit/reorder/publish controls.
130. Build the exercise editor for the first three exercise types.
131. Extend the exercise editor to all remaining exercise types.
132. Add vocabulary, letter/sound, grammar, and accepted-answer editors.
133. Add story, checkpoint, and boss editors.
134. Add image/audio upload with file type, size, alt-text, and transcript validation.
135. Build learner-mode preview for draft content.
136. Create a new content version whenever published content changes.
137. Build version comparison, preview, and restore.
138. Build JSON structural validation with useful error locations.
139. Build bulk-section import preview and import-as-draft.
140. Build single-lesson add/update preview and import-as-draft.
141. Record import results and perform an automatic curriculum export around large imports.
142. Build the content-report inbox and resolution workflow.
143. Add safe delete rules that protect learner history and referenced media.

**Phase gate:** Curriculum can be created, previewed, imported, published, corrected, rolled back, and reported without editing code.

## Phase 12 — Complete gamification

144. Finalize server-side XP rules for lessons, stories, checkpoints, bosses, and practice.
145. Track daily-goal progress in the learner's timezone.
146. Calculate current and best streaks from completed daily goals.
147. Build achievement definitions and server-side unlock evaluation.
148. Build the achievement collection and milestone celebrations.
149. Build the optional weekly XP leaderboard with minimal public profile fields.
150. Add leaderboard opt-out and remove opted-out learners from all public results.
151. Add basic XP farming limits while keeping personal use frictionless.

**Phase gate:** Gamification rewards genuine study, preserves privacy, and cannot be changed by browser-only manipulation.

## Phase 13 — Build learner and admin analytics

152. Calculate reading, listening, vocabulary, grammar, and comprehension indicators.
153. Build the accessible skill overview and radar-chart alternative.
154. Build accuracy-over-time and study-minutes trends.
155. Build XP-by-week and daily-goal history.
156. Build vocabulary mastery distribution and weak/mastered lists.
157. Build section and track progress views.
158. Add drill-down explanations for what influenced each skill score.
159. Add admin metrics for completion, error rate, lives lost, duration, hints, stories, and bosses.
160. Add filters that keep low-volume personal data understandable rather than misleading.

**Phase gate:** Every displayed metric agrees with source events and remains readable on a phone.

## Phase 14 — Privacy, security, recovery, and operations

161. Validate all mutations and imports on the server.
162. Audit every database table and storage bucket under learner, admin, and anonymous roles.
163. Add reasonable rate limits to authentication-adjacent and high-write operations.
164. Add safe file naming, content-type checks, size limits, and upload authorization.
165. Prevent privileged keys and private learner data from entering browser bundles or logs.
166. Build profile editing and leaderboard privacy controls.
167. Build learner data export.
168. Build account and learning-history deletion with a clear confirmation flow.
169. Add admin-action and destructive-operation audit records.
170. Add privacy-aware error reporting and production health checks.
171. Create weekly curriculum JSON export.
172. Create database backup/export instructions or automation supported by the selected plan.
173. Create and verify a media manifest plus a separate original-media backup process.
174. Perform a restore rehearsal into a clean local environment.

**Phase gate:** Security tests pass, privacy controls work, and a real backup can be restored.

## Phase 15 — Produce the broad curriculum

175. Approve the curriculum authoring template and learning-objective format.
176. Approve one consistent beginner Roman Urdu standard and accepted-variant policy.
177. Approve the audio pronunciation, normal/slow recording, and review workflow.
178. Approve the illustration style, naming rules, rights tracking, and reusable asset library.
179. Establish qualified Urdu review rules, with stricter review for advanced, Islamic, and scholarly material.
180. Populate Section 1: Meet the Urdu Alphabet, one unit at a time.
181. Populate Section 2: Letters in Detail, one unit at a time.
182. Populate Section 3: Reading Foundations, one unit at a time.
183. Populate Section 4: People and Everyday Objects, one unit at a time.
184. Populate Section 5: Greetings and Introductions, one unit at a time.
185. Populate Section 6: Actions and Simple Sentences, one unit at a time.
186. Populate Section 7: Everyday Conversation, one unit at a time.
187. Populate Section 8: Independent Reading and Listening, one unit at a time.
188. Populate Section 9: Intermediate Urdu, one unit at a time.
189. Populate Section 10: Advanced and Specialised Urdu, one unit at a time.
190. Populate the Conversation parallel track in approved unit batches.
191. Populate the Reading and Stories parallel track in approved unit batches.
192. Populate the Formal Urdu starter track in approved unit batches.
193. Populate the Islamic Urdu starter track in qualified-review batches.
194. Populate the Academic Urdu starter track in reviewed unit batches.
195. Confirm the broad-release target: roughly 8–12 sections, 50–80 units, 250–400 lessons, and 25–40 stories, adjusting for quality.

For every unit in steps 180–194, repeat this micro-cycle:

1. Define outcomes and prerequisite vocabulary.
2. Draft lessons and exercises in the canonical JSON format.
3. Review Urdu, Roman Urdu, English meaning, grammar, and difficulty.
4. Produce and review audio and necessary illustrations.
5. Validate and import the unit as draft.
6. Preview every exercise and run automated content checks.
7. Complete the unit as a learner on a phone.
8. Fix issues, publish the unit, and observe real error data before the next batch.

**Phase gate:** The app supports a coherent journey beyond the alphabet into everyday, intermediate, and starter advanced Urdu.

## Phase 15.5 — More variety in short lessons

- Keep the existing unit sequence, three lives and section assessments.
- Put two new applications of learned material into each unit’s Use it lesson. Rotate alternatives on replay without adding a required lesson.
- Choose one question per group on the server. Keep that choice on resume and retry. Fit review into a ten-question budget for the generated standard lessons.
- Review all alternatives in Admin. Test rotation locally before publishing the first batch.

**Phase gate** A learner encounters fresh examples without extra required steps. Verify a miss, resume and replay on a phone.

## Phase 16 — Release validation and personal launch

196. Test all core journeys on current mobile Safari, mobile Chrome, and desktop browsers.
197. Test mixed RTL/LTR layouts with long Urdu, Roman Urdu, and English strings.
198. Test slow networks, failed audio, expired sessions, interrupted lessons, and duplicate submissions.
199. Test keyboard-only, screen-reader, large-text, contrast, and reduced-motion use.
200. Test a clean account from sign-in through onboarding, lessons, story, checkpoint, boss, practice, and progress.
201. Test the full admin flow from draft creation/import through publish, correction, report, version restore, and export.
202. Run performance checks and optimize the learning path, lesson transitions, fonts, images, and audio loading.
203. Complete the security, privacy, and backup release checklists.
204. Import the approved production curriculum and media.
205. Point the production domain at Vercel and verify Supabase production configuration.
206. Perform a production smoke test and record the release version.
207. Begin real personal learning and maintain a prioritized content/UX issue log.

**Phase gate:** UrduGo meets the masterplan's definition of genuinely usable for personal learning.

## Phase 17 — Personal-use refinement

208. Fix correctness and technical issues found during real daily use.
209. Rebalance lessons using completion, error, lives-lost, and duration data.
210. Improve inconsistent audio, illustrations, hints, and Roman-support reduction.
211. Expand weak curriculum areas and add stories in small reviewed batches.
212. Review backup success and restore readiness regularly.

- You encounter it throughout the unit in different exercise formats. Eventually, you might memorise that exact sentence without fully understanding how to construct new sentences --> so like make it more variated and more dynamic
- ✅ Performance, it takes some time to load pages
- ✅ Show every section in order, highlight the current section and unit, and collapse inactive lessons.
- ✅ If Reviewed recording not available is like this, then dont show it in the units and sections, just fills up the screen 
- ✅ Reveal roman urdu and show hint button should be below the answer that the user can choose
- ✅ The question should be more visible, eg. alif was just the question, in section 3, but because it is just a vertical line, it was hard to notice the question
- Harder options for the answer, dont have east and west as answers, as then the user can maybe just use that as hint for what is correct, rather than actually understanding why the answer is what is correct and understading
- Where does reporting go to?
- More interactive responses, like in duolingo, it like notifies, and makes a sound, like better feedback, especially visually, maybe even animated or something like that
- Very slow in confirming the answer, should be most fast, also when continuing
- Where can I find the answer sheet? review.html?
- Der sker måske for mange ting, det svært at se hvor præcist skal øjnene falde og kigge
- Can one fast forward? Or like skip certain parts? Can we maybe make my account open all for testing? 
- Can we make some fake users that I can test on? 
- Shop for later
- ✅ Mascot NEEDS to be better, looks like a human, should be real animal Markhor
- ✅ completed tracks can be collapsed
- Practice logo giver ikke mening
- ✅ Det tager meget lang tid at skifte sider, generelt meget slow i navigation
- Better font, not something generic, maybe we can even also improve the UI, colors etc.
- Logo
- How do I open all the locked paths?
- Confusing with baRi he
- ✅ this give away the answer ![alt text](<01.18 =.png>)
- give boss battle a speciel red color or something to make it look harder, not because it has to be, but just giving it a little boss battle vibe 
- ✅ Checkpoint and boss battle should have more questions and test more. Should be a little harder, still same learning points, but the scope or question can/should be somewhat outside what have been learned in the other units so something new that the user has not ben seen. Eg. Other words sentences
    - ✅ They should also have more variated questions, not just mcq. Now I haven’t done the other boss battles, maybe it is only the beginning that is like this
- What is difference between checkpoint and boss battle? In terms of learning?
- Have similar answers and something that seems a liked, making the choice harder to choose
- ✅ When navigating back, you always end up in the top of the screen, should return you to where you clicked in on
- ✅ Clicking the home button, should redirect to /home not root /
- ✅ Have to scroll way too far down
- ✅ Hide Roman Urdu and hints on alphabet questions that test letter names and sounds.
- Der hvor der står urdu på urdu, i button skriv urdu go på urdu
- Er section 1 og 2 bare test fra før? 
- Hailstones is unnatural?
- Zara for little? Er det ikke chota? Som om det er unnatural oversættelser
- Der var en boss battle hvor man ikke fik svaret om det var korrekt eller forkert på det sidste spørgsmål den hoppede direkte til final screen
- Create more stories and reading, use from the website that I used to read from before, then look through all (or most of them) rank them from easy to hard 
- ✅ Run failed in pipeline on GitHub 
- Boss battle skal være lidt mere randomised spørgsmål, det er de samme hver gang 




**Phase gate:** The personal product is stable and educationally useful over sustained use.

## Phase 18 — Optional public-readiness gate

Do this only when there is real demand for a public launch.

213. Confirm content ownership and obtain qualified review of the public curriculum.
214. Prepare privacy policy, retention policy, processor list, cookie explanation, and incident process.
215. Review age-related and international GDPR requirements for a 13+ public audience.
216. Add account recovery and public support workflows.
217. Add production monitoring, alerting, and tested multi-user backups.
218. Load-test the main learning and admin flows.
219. Review infrastructure limits, costs, storage, email delivery, and upgrade plans.
220. Strengthen leaderboard anti-abuse and server-side event validation.
221. Perform an external-style security review of authentication, RLS, storage, imports, and admin actions.
222. Run a small invited beta and resolve launch-blocking findings.
223. Make a separate go/no-go decision for public release.

## Later roadmap, not part of this build

Native mobile apps, offline lessons, pronunciation grading, speaking conversations, handwriting, learner-facing AI, admin AI generation, gems/shop, friends, messaging, push notifications, more teaching languages, certificates, public contributions, poetry collections, and APIs should each receive a new product plan after the core experience proves useful.
