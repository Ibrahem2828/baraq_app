# Phase 05: AI characters and job lifecycle

Part of the [mobile professionalization plan](README.md). Shared references: [API matrix](FEATURE_AND_API_MATRIX.md#ai-job-public-contract-django), [decisions](DEPENDENCIES_AND_DECISIONS.md), [acceptance matrix](ACCEPTANCE_AND_TEST_MATRIX.md).

Status of every task: **PLANNED**.

## 1. Objective and learner benefit

When a student asks Fahes for a quiz, Khota for a plan, or Rasheed for advice, they should know what was asked, see honest progress, be able to leave and come back, and end on the right result. A failure should say what happened and what to do next. Today results can appear as raw JSON, errors collapse into one message, and nothing refreshes when a job finishes.

The mobile app talks to Django only. It never calls the AI service or a provider, and it never holds their secrets.

## 2. Current behaviour

| Area | State | Evidence | Class |
|---|---|---|---|
| Roster | `MOBILE_V1_CHARACTER_KEYS = ["rasheed","fahes","khota"]`; Kholasa and Sada routes unregistered (flags false); the roster filters the action list, results routing and subscription rows | `featureFlags.ts:14,28-29`; `AppNavigator.tsx:98-111`; `characters.ts:76`; `aiJobRouter.ts:18-29` | code-supported |
| Task entry | Only from a source or collection (SourceUse, CollectionUse). Task type chosen from the character action list; generic error on failure | `SourceUseScreen.tsx`, `CollectionUseScreen.tsx` | code-supported |
| Create request | `POST ai/jobs/` with `{task_type, source|collection, …}`. No `project`, no `force`. The server dedupes by user, task, project, source/collection, input and parameters (200 when it reuses one, 202 when new) | `aiJob.types.ts:62-70`; `apps/ai_integration/services.py:849-866`; `views.py` | code-supported |
| Status values | Mobile has 8; the backend has 10 (`output_ready`, `materializing` missing). `progress_stage` is ignored | `aiJob.types.ts:10-18`; `apps/ai_integration/models.py:28-38`; `serializers.py:161-165` | code-supported |
| Task name drift | Mobile types and sends legacy `kholasa_summary`/`sada_transcription`; the backend returns `kholasa_generate_summary`/`sada_transcribe_audio` (write side accepts aliases) | `aiJob.types.ts:3-8`; `serializers.py:17-26` | code-supported |
| Polling | App-root `useAIJobsLifecycle`: 2/3/5/10 s back-off, pauses when backgrounded or offline, resumes from SecureStore after a restart, stops on terminal status. **Any error, including 403/404, reschedules every 5 s forever** | `useAIJobsLifecycle.tsx:17-23,57-82` | code-supported |
| Tracking storage | SecureStore key `BARAQ_ACTIVE_AI_JOBS`, capped at 20, not user-scoped; cleared by `clearLocalSession`; mounted before session restore | `activeAIJobsStorage.ts`; `sessionCleanup.ts:25`; `App.tsx:44` | code-supported |
| Progress UI | Labels for 8 statuses; 6-step indicator; no invented percentage (`actualProgress` is never passed) | `AIJobStatusCard.tsx:6`; `AIJobProgressIndicator.tsx:8`; `AIJobProgressScreen.tsx:116` | code-supported |
| Result UI | Completed shows `JSON.stringify(result_payload)` (≤ 6000 chars) in a card. The router opens plan/quiz/recommendation by `result_id` | `AIJobProgressScreen.tsx:28-36,125-130`; `aiJobRouter.ts:14-31` | code-supported |
| Cancel and retry | Cancel has no confirmation. "إعادة المحاولة" on a failed job calls `goBack()`; `force` is never sent | `AIJobProgressScreen.tsx:124` | code-supported |
| Feedback | Yes/no → `{rating:5,is_helpful:true}` / `{rating:1,is_helpful:false}`; no comment; "submitted" is local state only | `AIJobFeedback.tsx` | code-supported |
| Credits | Nothing invalidates subscription usage, quizzes, plans or recommendations after a job completes | `aiJobsQueries.ts:30-33` | code-supported |
| Error codes | Backend returns `ai_service_disabled`, `character_not_allowed`, `character_limit_reached`, `ai_request_limit_reached`, `too_many_sources`, `source_not_ready`, `project_not_active`. Mobile maps none | `apps/subscriptions/services.py:274-290,419-433`; `apps/ai_integration/services.py:133-143,686-775` | code-supported |
| Capabilities | Per-source/collection `capabilities/` are used; the global `ai/capabilities/` query has no consumer | `aiJobsQueries.ts:35-40`; `SourceUseScreen.tsx:40-47` | code-supported |
| Exposed fields | The student-facing AI job serializer includes `provider_account`, `model_name`, token counts and `cost_usd` | `serializers.py:155-156` | code-supported |

## 3. Target behaviour

### Per-character task flows (V1)

| Character | Task type | Entry | Inputs the form may offer (each must map to a backend field) | Result |
|---|---|---|---|---|
| Fahes | `fahes_generate_quiz` | Quizzes tab → "اختبار جديد"; Source → "استخدم مع…" | sources, question count, difficulty, question types, scope/units, note | `QuizDetails` |
| Khota | `khota_generate_plan` | Plan tab → "خطة جديدة"; Source → "استخدم مع…" | sources, start/end dates, daily minutes, excluded days, note | `StudyPlanDetails` |
| Rasheed | `rasheed_recommendations` | Home advice card → "حدّث النصيحة"; Account/Recommendations | subject scope (no free text needed) | `RecommendationDetails` |

The form shows a field only if the backend serializer accepts it for that task. Phase 05 starts by listing, from `apps/ai_integration/serializers.py` and the capability payloads, exactly which `input`/`parameters` keys each task takes. Any control in the wireframes of [Phase 02](02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md#visual-qa-protocol) that has no backend field is **dropped from the UI**, not faked. Khota's schedule is computed deterministically on the server, so the form collects constraints (dates, minutes, excluded days), not a free-form schedule.

### Lifecycle (public Django contract only)

```mermaid
stateDiagram-v2
  [*] --> Submitting: tap "اطلب"
  Submitting --> Tracked: 202/200 + public_id
  Submitting --> FormError: 400/403/503 (per-code copy)
  Tracked --> Running: created…materializing
  Running --> Completed: completed
  Running --> Failed: failed
  Running --> Canceled: canceled
  Running --> Running: network error (keep last state, back-off)
  Completed --> ResultOpen: open result_type/result_id
  Failed --> Submitting: "حاول مرة أخرى" (force=true)
```

Rules:
1. **Identity of the action.** The submit button is disabled from tap until the response, and the form generates one `Idempotency`-style key per user action only if the backend offers a field for it. Otherwise it relies on the server's own dedup, which already returns 200 for an identical recent request.
2. **Honest progress.** Steps come from `progress_stage` where present, otherwise from `status`; unknown values show a neutral "جارٍ المعالجة". There are no percentages.
3. **Network failure is not failure.** A failed poll keeps the last state and shows "لا نستطيع التحقق الآن". Only an authoritative `failed`/`canceled` ends the job.
4. **Give up on permanent errors.** 401 (after refresh failure) stops tracking. 403/404 untrack the job and show "لم نعد نجد هذه المهمة". Other errors back off to 60 s, then stop after 30 min, keeping the job in a "تحقّق يدويًا" state.
5. **Account isolation.** The storage key includes the user id; the lifecycle hook starts only after session restore; logout aborts in-flight polls and ignores their late results.
6. **Terminal behaviour.** Polling stops on terminal state; the student gets one local notification-style toast; the destination screens' queries are invalidated.

### Before and after

- **Before:** a completed quiz job shows a card of JSON; the quiz list does not show the new quiz until the student pulls to refresh.
  **After:** "اكتمل اختبارك" with the button "افتح الاختبار"; the Quizzes list and subscription usage are already refreshed.
- **Before:** at the monthly limit, "تعذر إنشاء المهمة الذكية."
  **After:** "وصلت إلى حدّ طلبات فاحص لهذا الشهر." with "عرض الاشتراك" and "رجوع".
- **Before:** a failed job's retry button just goes back.
  **After:** "حاول مرة أخرى" re-submits (with `force`, because the failed request would otherwise dedupe).

<a id="ui-states-and-copy"></a>
### UI states and copy

| Situation (code) | Arabic copy | Action |
|---|---|---|
| Service disabled (`ai_service_disabled`, 503) | "خدمة الذكاء الاصطناعي متوقفة مؤقتًا. حاول لاحقًا." | رجوع |
| Character not in plan (`character_not_allowed`) | "هذه الميزة غير متاحة في اشتراكك الحالي." | عرض الاشتراك |
| Monthly character limit (`character_limit_reached`) | "وصلت إلى حدّ هذا الشهر لهذه الميزة." | عرض الاشتراك |
| Total AI limit (`ai_request_limit_reached`) | "استهلكت طلباتك الذكية لهذا الشهر." | عرض الاشتراك |
| Source not ready (`source_not_ready`) | "الملف لم يجهز بعد. انتظر حتى يصبح جاهزًا." | الذهاب إلى المكتبة |
| Too many sources (`too_many_sources`) | "اخترت مصادر أكثر من المسموح ({n})." | تعديل الاختيار |
| Project inactive (`project_not_active`) | "هذا المشروع مؤرشف." | رجوع |
| Validation (400, field errors) | Arabic text under the field | – |
| No connection when submitting | "لا يوجد اتصال. لم يُرسل الطلب." | إعادة المحاولة |
| Queued/running | "{اسم الشخصية} يُعدّ طلبك. يمكنك مغادرة الشاشة." | إلغاء المهمة |
| Failed (`failed`) | "تعذّر إكمال الطلب. لم يُخصم من رصيدك." only if the backend's settlement confirms it; otherwise "تعذّر إكمال الطلب." | حاول مرة أخرى · رجوع |
| Canceled | "أُلغي الطلب." | رجوع |
| Completed, result link missing | "اكتمل الطلب لكن تعذّر فتح النتيجة. حدّث القائمة." | تحديث |

Whether the credit is released on failure is **not asserted** in copy until MOB-P05-006 verifies it against the backend's credit settlement code.

Accessibility: step changes use a polite live region; the cancel confirmation is a native alert; character art is decorative.

### Result, warnings, citations and feedback

- Results open the real result screen. The progress screen never renders `result_payload`.
- If the job carries warnings (for example a narrowed scope), show them as an info card above the result link: "تنبيه: …". Warning text arrives from the server; only known codes are shown, with Arabic copy.
- Citations are a feature of the result screens (quiz explanations, recommendation evidence). This phase only makes sure they are not dropped by normalization.
- Feedback: after completion, "هل كانت النتيجة مفيدة؟ [نعم] [لا]" and an optional comment (≤ 500 characters, which must match the serializer's limit). Make clear what is sent: "نرسل تقييمك فقط، لا ملفاتك." The submitted state comes from the server if B-03 exposes it, otherwise from a user-scoped local record.

<a id="gated-backlog-kholasa-and-sada"></a>
### Gated backlog: Kholasa and Sada

Neither is exposed in V1. Each needs every gate below before its flag, route or copy appears:

| Gate | Kholasa (summary) | Sada (transcription) |
|---|---|---|
| Client | Task form, `Summaries` screens verified, citation rendering | Audio picker (types/limits), long-file UX, segment viewer |
| Backend | Capability enabled for the plan; materializer verified | Same, plus audio source processing |
| AI service | Production-enabled and budgeted | STT provider path enabled and budgeted |
| Entitlement | Plan and credit rules defined | Same |
| Release | Device tests on the staging API; privacy review | Same, with audio-specific privacy text |

Do not build chat, voice conversation or offline generation. None exists in the contract.

## 4. Scope

In scope:
- the three V1 character flows
- the shared task form
- lifecycle, polling and storage
- error mapping
- the result routing and feedback
- query invalidation
- capability use

Out of scope:
- Kholasa and Sada UI
- any AI-service or backend change except those listed as B-xx
- streaming

## 5. Entry prerequisites

- Phase 03 (error copy, list data) and Phase 04 MOB-P04-008 (source picker).
- Phase 01 MOB-P01-007 (the task-form route).
- D-03/B-04 for the `project` field.
- X-05: a check of `/ai/capabilities/` with an authorized test account for which characters are live in production (not read from code).

## 6. Tasks

| ID | Task | Effort |
|---|---|---|
| MOB-P05-001 | **Types.** Update `AIJobStatus`, `AIJob` (add `project`, `progress_stage`, `contract_version`, `request_id`), task names, and `CreateAIJobPayload` (`project?`, `force?`, `source_ids?` only if the serializer takes them). Make label maps exhaustive with a typed fallback | S |
| MOB-P05-002 | Progress UI from `progress_stage`/`status`: map all 10 statuses and 9 stages to the step indicator and `BaraqLiveProgressLine`; add a unit test per value | S |
| MOB-P05-003 | **`AITaskForm`** per character with exactly the backend-accepted fields; use `SourcePicker`; submit guards; per-code errors from `errorCopy` (Phase 03) | L |
| MOB-P05-004 | Result and failure presentation: remove the raw JSON card; add warnings card; map failure reasons; stop showing server `error_message`. (B-03 removes provider fields server-side; mobile already ignores them) | S |
| MOB-P05-005 | **Lifecycle hardening.** User-scoped storage key; start after session restore; abort and ignore polls after logout; permanent-error untracking; back-off to 60 s and give up after 30 min; fix the stale-closure timer | M |
| MOB-P05-006 | Cancel and retry. Cancel confirmation; handle the cancel-versus-complete race (a 409 or an already-completed response refreshes state instead of showing an error); retry re-submits with `force`. **Verify credit settlement in `apps/ai_integration/services.py` and `apps/subscriptions/services.py` before writing credit copy** | M |
| MOB-P05-007 | Invalidate on terminal state: `subscriptions/me`, and the result domain (`quizzes`, `studyPlans`, `todayPlan`, `weekPlan`, `recommendations`) | S |
| MOB-P05-008 | Capabilities: read the global capabilities once per session (`service_enabled`) for a hub-level banner; keep per-source capabilities; show only what the server marks available; replace the static "متاح" labels and static Rasheed tips; consume X-05 results | M |
| MOB-P05-009 | Resume: reopening a tracked job from Home's "تابع" card and from a notification; deep link `baraq://ai-job/<public_id>` (validated as a UUID) added to the allowed deep links | M |
| MOB-P05-010 | Gated Kholasa/Sada backlog as a checklist in this file only; no code | S |
| MOB-P05-011 | Feedback: optional comment, submitted state, 409 handling, consent line | S |

## 7. Affected modules

- **Existing:**
  - `src/features/aiJobs/*` (api, components, hooks, screens, storage, types, utils)
  - `src/features/sources/screens/{SourceUse,CollectionUse}Screen.tsx`
  - `src/features/characters/*`
  - `src/services/api/errorCopy.ts` (Phase 03)
  - `src/hooks/useAppBootstrap.ts`
- **Proposed:** `src/features/aiJobs/screens/AITaskFormScreen.tsx` and per-character field components.

## 8. Contracts and owners

| Change | Owner |
|---|---|
| Types and mappings | mobile |
| `project` rule | backend (B-04) |
| Student serializer field trimming; `feedback_submitted` | backend (B-03) |
| Which characters are live; credit-release rule on failure | operations/backend: verify, do not assume |

## 9. Tests mapped to tasks

| Task | Verification |
|---|---|
| P05-001/002 | One test per backend status/stage value: label and step are defined, with the fallback for an unknown value (MOB-AT-050) |
| P05-003 | Unit: double-tap sends one request; a 403 `character_limit_reached` shows its copy and the subscription action (MOB-AT-051) |
| P05-005 | Unit with fake timers: 404 untracks; offline pauses; background pauses; logout during an in-flight poll leaves nothing tracked; user B never sees user A's job (MOB-AT-052) |
| P05-006 | Unit: cancel-versus-complete race resolves to `completed`; retry sends `force` (MOB-AT-053) |
| P05-007 | Unit: terminal state invalidates the listed keys (MOB-AT-054) |
| Device (staging, mock provider budget) | Create a quiz job → background the app → relaunch → open the result (MOB-AT-055) |

## 10. Acceptance criteria

- **Given** a student taps "اطلب الاختبار" twice quickly, **when** the first request is in flight, **then** exactly one job is created.
- **Given** a running job and the app killed, **when** the student relaunches, **then** the job is tracked again and, on completion, "افتح الاختبار" opens the correct quiz.
- **Given** a completed job, **when** the student returns to the Quizzes tab, **then** the new quiz is listed without manual refresh.
- **Given** logout and login as another user, **when** the lifecycle runs, **then** no job of the first user is polled or shown.
- **Given** a server status the app does not know, **when** displayed, **then** the screen shows the neutral processing state and does not crash or go blank.

## 11. Risks, rollout and rollback

- **Provider cost in tests:** device runs must use a staging backend with budget caps or the mock provider (D-06). Never run live AI calls from production accounts for testing.
- **Form fields must track the backend.** The contract test (Phase 03) covers the route; add a fixture for each task's accepted input keys.
- **`force` on retry** can create a second charge. Confirm the settlement rules before enabling it, and keep it behind a constant until verified.
- Rollback: the form can be switched off per character with a constant, leaving the source-based entry.

## 12. Effort and dependencies

L, about 3–4 weeks. P05-001/002/005/007 can start after Phase 03. P05-003 waits on Phases 01 and 04. Confidence: medium. The form fields are read from source, and credit copy depends on verification.

## 13. Exit gate

- [ ] All 10 statuses and 9 stages handled (planned)
- [ ] Lifecycle isolation and give-up tests pass (planned)
- [ ] Each V1 character flow works end to end against staging (planned)
- [ ] No raw payload or server text in the AI UI (planned)

## 14. Handoff prompt

> Implement Phase 05 from `docs/mobile-professionalization/05_AI_CHARACTERS_AND_JOB_LIFECYCLE.md` in `D:\baraaq\code\current\Baraq-App`. First list each task's accepted input fields from the backend serializers and record them in the task-form code comments with file references. Do not call AI providers or production. Do not expose Kholasa or Sada. Do not write credit-refund copy until MOB-P05-006 verification is done. One commit per task; keep typecheck, lint and Jest green.
