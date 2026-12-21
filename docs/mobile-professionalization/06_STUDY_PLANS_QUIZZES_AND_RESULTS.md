# Phase 06: Study plans, quizzes and results

Part of the [mobile professionalization plan](README.md). Shared references: [API matrix](FEATURE_AND_API_MATRIX.md), [screen matrix](SCREEN_AND_ROUTE_MATRIX.md), [decisions](DEPENDENCIES_AND_DECISIONS.md), [acceptance matrix](ACCEPTANCE_AND_TEST_MATRIX.md).

Status of every task: **PLANNED**.

## 1. Objective and learner benefit

This is the daily-use core: what to study today, a quiz that doesn't lose answers, and a result that explains mistakes. A student who closes the app mid-quiz should come back to where they were. A student who skips a task should see it described the same way everywhere.

## 2. Current behaviour

| Area | State | Evidence | Class |
|---|---|---|---|
| Today / week / plans | Today and Week are separate stack screens; the Plans tab has no link to either; Week shows ≤ 3 tasks/day with no "more", an empty week traps navigation, ISO dates are shown | `WeekPlanScreen.tsx:73-84,142,168`; `StudyPlansScreen.tsx` | code-supported |
| Task actions | complete/skip/reopen call the API; no optimistic update; on success many queries invalidate; only the tapped button shows loading, siblings stay tappable; a single `pendingAction` is overwritten | `studyPlansQueries.ts:48-68`; `StudyTaskActionButtons.tsx:28` | code-supported |
| Wording | The "تخطي" (skip) action reports "مؤجلة" (postponed) | `TodayTasksScreen.tsx:168` | code-supported |
| Cache keys | `todayPlan` has no date (stale across midnight); `studyPlanTasks` ignores params; create/update/delete don't invalidate `weekPlan` | `studyPlansQueries.ts:103-166` | code-supported |
| Plan details | "الباك" wording; a dead disabled "تعديل الخطة سيضاف لاحقًا"; reads `plan.subject.name` without a null guard; after delete pushes `StudyPlans` | `StudyPlanDetailsScreen.tsx:177,237,278-284,110` | code-supported |
| Plan create | A direct POST with typed `YYYY-MM-DD` dates, "manual" or "ai" | `StudyPlanCreateScreen.tsx:37-71,43,47` | code-supported |
| Quiz create | A direct POST, default `generation_type` "manual", no question authoring and no source | `QuizCreateScreen.tsx:146` | hypothesis (empty quiz) |
| Quiz start | `start/` response is seeded into the attempt cache as `QuizAttemptDetail` (`quizzesQueries.ts:111`); details always start a new attempt; `useQuizAttemptsQuery` is unused | `QuizDetailsScreen.tsx`; `quizzesQueries.ts:111` | code-supported; response shape unverified |
| Answer saving | Choice answers saved per tap; text answers only on Next/Previous/Submit; no `beforeRemove` or AppState handling | `QuizSolveScreen.tsx:131-199` | code-supported |
| Submit | The button shows loading only while the submit mutation runs, not during the pre-submit save; the timer auto-submit is not guarded against a manual submit | `QuizSolveScreen.tsx:104-106,206-211,433` | code-supported |
| Result | Score, counts, recommendations, per-question review; copy says "أعد الاختبار" with no retake button; review is not filtered to wrong answers; empty `text_answer` shows "إجابتك: " | `QuizResultScreen.tsx:71,144,160` | code-supported |
| Quiz cache | Submitting doesn't invalidate `["quiz", id]`; the list count shows the page length | `quizzesQueries.ts:171-176`; `QuizListScreen.tsx:120` | code-supported |
| Recommendations | List + details; mark-read effect depends on the mutation object | `RecommendationDetailsScreen.tsx:52-54` | hypothesis |
| Mistake review | Not in the app; backend has `mistakes/`, `mistakes/review-queue/`, `mistakes/flashcards/review/` | `apps/mistakes/urls.py:7-11` | code-supported |
| Server filter for attempts | `quiz-attempts/?quiz=<id>&status=<s>` exists | `apps/quizzes/views.py:257-267` | code-supported |

## 3. Target behaviour

- **Before:** a student types a short answer, switches to the messaging app to check a formula, and the quiz screen is gone with the answer.
  **After:** the typed answer is saved locally on every change (debounced 500 ms) and to the server on Next or when the app goes to the background. On return, the same question shows the same text.
- **Before:** QuizDetails always creates a new attempt, so an unfinished one is stranded.
  **After:** QuizDetails shows "تابع من حيث توقفت (٤/١٠)" when `quiz-attempts/?quiz=<id>&status=in_progress` returns one, with "ابدأ من جديد" as the secondary action (which abandons the old attempt after confirmation).
- **Before:** at question 10 the student double-taps Submit; two requests fire.
  **After:** Submit disables at the first tap, waits for the pending answer save, then submits once. If the timer ends at the same moment, one submission wins and the other is ignored.
- **Before:** the Plans tab lists plans; Today and Week hang off the Home screen.
  **After:** the Plan tab has a segmented control "اليوم · الأسبوع · كل الخطط", with Today as the default.

### Plans

- One screen for today/week/all in the Plan tab ([Phase 01](01_PRODUCT_NAVIGATION_AND_SCOPE.md)).
- Week days are expandable, all tasks visible; dates in Arabic long form ("الأحد ١٥ ديسمبر") through one formatter; the week is navigable even when empty.
- Task action buttons are per task. While a task's action is pending, only that task is disabled.
- Skip and reopen use consistent wording: "تخطّي" → status "متخطّاة".
- Plan creation: the AI path (Khota, Phase 05) is primary. The manual path remains, with a date picker and the same validation (D-05).

### Quizzes

- The Quizzes tab shows an in-progress attempt first.
- The list is paginated; counts come from the server total.
- QuizCreate follows D-05; if the direct form stays, it must either let the student pick a source (AI generation) or be removed.
- Solving: autosave; confirmation before leaving ("سيتم حفظ إجاباتك. هل تريد المغادرة؟"); a submit confirmation that lists unanswered questions.
- Result: score, then a mistakes-first review ("أخطاؤك (٣)") with the correct answer and the explanation, a full-review toggle, and actions: "اختبار جديد", "راجع الأخطاء", "العودة للاختبارات". Retake only if the backend permits new attempts for the same quiz (verify).
- Time limits: the timer is advisory text unless the server enforces it. Verify the server rule before writing "الوقت انتهى" copy.

### Rasheed advice

Grounded in server performance data. With no history, the card says "لا توجد نتائج كافية بعد. حلّ اختبارًا واحدًا على الأقل لتحصل على نصيحة دقيقة." and links to "اختبار جديد". It never shows invented advice (replace the static tips, MOB-P05-008).

### Cross-feature navigation

Task → plan → source link ("افتح المصدر"). Result → "اختبار جديد من نفس المصدر" when the quiz records its source. Recommendation → the weak topic's source, when present. Each link shows only if the field exists.

## 4. Scope

In scope:
- the Plan and Quizzes tab content
- task actions
- attempt resume
- answer persistence
- submit safety
- the result and mistake review
- recommendation detail fixes
- cache keys and invalidation

Out of scope:
- AI creation internals (Phase 05)
- question authoring
- group study
- a spaced-repetition or flashcard UI (candidate after this phase)

## 5. Entry prerequisites

Phase 03 (list data, error copy) and Phase 01 (the tab structure). The quiz start response shape must be checked on a local backend first (MOB-P06-001).

## 6. Tasks

| ID | Task | Effort |
|---|---|---|
| MOB-P06-001 | **Verify and fix the quiz attempt flow.** On a local backend, record the real `start/` response and the attempt-detail response; fix the cache seeding type; add attempt resume via `quiz-attempts/?quiz&status=in_progress`; add "ابدأ من جديد" with confirmation | M |
| MOB-P06-002 | Answer persistence: local draft per attempt in app storage (cleared on submit and on logout), debounced; save on background (`AppState`) and on `beforeRemove`; restore on mount; reconcile with the server's saved answer | M |
| MOB-P06-003 | Submit safety: single in-flight submit, wait for pending saves, one submission wins against the timer; confirmation listing unanswered questions; handle "already submitted" from the server | M |
| MOB-P06-004 | Result: mistakes-first review, empty-answer text, actions per the target above, correct retake button or copy; invalidate `["quiz",id]`, the list and Rasheed inputs after submit | M |
| MOB-P06-005 | QuizCreate per D-05: remove the manual-without-questions path, or add source selection through `SourcePicker` | S–M |
| MOB-P06-006 | Plan tab: segmented Today/Week/All; week days expandable; navigable empty weeks; formatted dates; pull-to-refresh | M |
| MOB-P06-007 | Task actions: per-task pending state; wording fix; key `todayPlan` by local date and refetch on day change; `weekPlan`/`planTasks` invalidation after any plan or task mutation | S |
| MOB-P06-008 | Pagination for quizzes, plans, recommendations (`useInfiniteQuery`); server totals; debounced search | M |
| MOB-P06-009 | Plan create: a date picker (Arabic locale, Gregorian dates only) and validation that end ≥ start; follow D-05 for the manual-versus-AI split | M |
| MOB-P06-010 | Plan and task details: remove "الباك" text and the dead edit button (or implement edit if the backend allows it: check `editStudyPlan`), null-guard `subject`, back-navigation after delete, plan/source links, unknown-status fallback | S |
| MOB-P06-011 | Recommendations: fix the mark-read effect to run once per id; no-history state; remove static tips | S |
| MOB-P06-012 | Mistake review (candidate): review `apps/mistakes` serializers and student permission; if suitable, add "راجع أخطائي" to the result and Home. Decide after review; not part of the V1.1 minimum | M |

## 7. Affected modules

- **Existing:**
  - `src/features/studyPlans/*`, `src/features/quizzes/*`, `src/features/recommendations/*`
  - `src/features/home/screens/HomeScreen.tsx`
  - `src/services/queryClient.ts`
  - app storage helpers
- **Proposed:** `src/features/quizzes/storage/attemptDrafts.ts`, `src/features/studyPlans/utils/dateFormat.ts`, `src/features/quizzes/components/ResumeAttemptCard.tsx`.

## 8. UI states, copy and accessibility

| Situation | Arabic copy |
|---|---|
| Resume | "تابع اختبارك: ٤ من ١٠ أسئلة" · [تابع] [ابدأ من جديد] |
| Leave quiz | "سنحفظ إجاباتك. هل تريد المغادرة؟" · [مغادرة] [البقاء] |
| Submit | "لم تُجب عن {n} أسئلة. هل تريد التسليم؟" · [سلّم] [راجع] |
| Already submitted | "سُلّم هذا الاختبار من قبل." · [عرض النتيجة] |
| Answer saved | "تم حفظ إجابتك" (live region, subtle) |
| Save failed | "تعذّر حفظ إجابتك. سنحاول مجددًا." |
| Empty today | "لا مهام اليوم. استمتع بيوم خفيف أو ابدأ اختبارًا." |
| Skipped task | "متخطّاة" |
| No advice yet | "لا توجد نتائج كافية بعد…" |

Accessibility: each answer option is a radio with a selected state and a 48 dp target; the timer is not announced every second (announce at 5, 1 and 0 minutes); task action buttons name their task ("إنجاز: مراجعة الفصل ٣").

## 9. Contracts and owners

| Change | Owner |
|---|---|
| Attempt resume (filter exists) | mobile |
| Retake and time-limit rules | confirm in `apps/quizzes` code; backend if unclear |
| Mistake review | backend review, then mobile |

## 10. Tests mapped to tasks

| Task | Verification |
|---|---|
| P06-001 | Local-backend integration: start → fetch attempt → answer → submit → result with a seeded quiz (MOB-AT-060) |
| P06-002 | Unit: draft saved on change, restored after remount, cleared after submit and on logout (MOB-AT-061) |
| P06-003 | Unit: double-tap and timer-vs-manual race produce one submit (MOB-AT-062) |
| P06-004 | Unit: wrong answers listed first; empty answer text handled |
| P06-006/007 | Unit: each task button has its own pending state; day rollover refetches `todayPlan` (MOB-AT-063) |
| Device | Kill the app mid-quiz and relaunch; Android Back during solving; rotate not applicable (portrait only) (MOB-AT-064) |

## 11. Acceptance criteria

- **Given** an in-progress attempt, **when** the student reopens the quiz, **then** the resume card shows the real progress and continues at the right question with saved answers.
- **Given** a typed short answer and the app sent to background, **when** the student returns, **then** the text is still there.
- **Given** two rapid Submit taps, **then** exactly one `submit/` request is sent.
- **Given** a week with 5 tasks on one day, **when** the day is opened, **then** all 5 are visible.
- **Given** a skipped task, **then** every screen calls it "متخطّاة".

## 12. Risks, rollout and rollback

- Local drafts hold learner answers, which is personal data: clear them on logout, submit and abandon; list them in `PRIVACY_DATA_INVENTORY.md`.
- Server and local answers can disagree: the server wins after a successful sync; show the draft only while a save is pending.
- Rollback: per commit; the resume card can be disabled by a constant.

## 13. Effort and dependencies

L, about 3 weeks. P06-001 first (it settles the shape question). P06-006/007/008 run in parallel with the quiz tasks. Confidence: medium until P06-001.

## 14. Exit gate

- [ ] Attempt flow verified against a local backend (planned)
- [ ] No answer loss on background or kill (planned)
- [ ] One submit under any double-tap or timer race (planned)
- [ ] Week and Today complete, with consistent wording (planned)

## 15. Handoff prompt

> Implement Phase 06 from `docs/mobile-professionalization/06_STUDY_PLANS_QUIZZES_AND_RESULTS.md` in `D:\baraaq\code\current\Baraq-App`. Start with MOB-P06-001 against a local backend with a seeded quiz; record the real response shapes in the test fixtures. Do not invent time-limit or retake behaviour: confirm it in the backend code first. Do not add question authoring. One commit per task; keep typecheck, lint and Jest green.
