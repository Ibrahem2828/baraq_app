# Feature and API matrix

Part of the [mobile professionalization plan](README.md). For each feature the matrix records three things: the endpoints it calls, whether those match the Django backend, and which team owns each required change.

Sources:
- the mobile repo at `9456694`;
- backend source at `D:\baraaq\code\current\Baraaq_back\backend`;
- the generated contract `contracts/mobile_api_contract.json` (219 endpoints, version 1.0.0, generated 2026-12-14).

The live backend `0a86642` uses the same response renderer.

Owner codes: **M** mobile-only · **B** backend-dependent · **AI** AI-service-dependent · **C** configuration · **R** release/operations.

## Shared request pipeline

| Concern | Current behaviour | Gap | Owner | Task |
|---|---|---|---|---|
| Base URL | `EXPO_PUBLIC_API_BASE_URL` normalized; HTTPS and host rules in production; `/api/v1` added per route (`src/config/env.ts`, `src/config/api.ts`) | Throws at module load when missing (F-44); README shows another domain (F-35) | M, C | MOB-P03-010 |
| Headers | `Accept`/`Content-Type: application/json`, `X-Request-ID`, Bearer (`src/services/api/apiClient.ts:32-64`) | JSON content type also applied to `FormData` (F-03); no `Accept-Language` (fine for Arabic-only UI; record it); refresh call has no request id | M | MOB-P04-001, MOB-P03-012 |
| Timeout / retry | 20 s; GET/HEAD/OPTIONS retried once on no-response or 502/503/504 | Upload needs its own timeout; mutations correctly never auto-retry | M | MOB-P04-002 |
| Refresh | Single flight, session generation guard, clear only when refresh is rejected | Good. Keep the tests (`useAuth.logoutRefreshRace.test.ts`) | – | – |
| Success envelope | `unwrapEnvelope` returns `data`, drops `message`, `meta`, `request_id` | **Lists lose `meta`** (F-01) | M | MOB-P03-001, -002 |
| Error envelope | `AppError {code, message, status, fieldErrors, requestId, retryAfterSeconds, backendCode}`; message prefers server text | Server English/technical text reaches students (F-08); screens check `instanceof Error` (F-10) | M | MOB-P03-006 |
| Contract drift | `apiRoutes.test.ts` checks prefixes only | No contract test (F-34); `health/` is missing from the generated contract | M, B | MOB-P03-003, B-06 |

## Endpoints by feature

"Route OK" means the backend route and method exist. Except where a note says otherwise, request fields were checked against the serializers. ID types match throughout: uuid strings for projects and AI jobs, integers elsewhere.

| Feature | Mobile file | Endpoints (under `/api/v1/`) | Route OK | Response handling | Owner of fix | Task |
|---|---|---|---|---|---|---|
| Auth | `features/auth/api/authApi.ts` | `auth/login|register|verify-email|resend-otp|refresh|logout|change-password|password-reset[/confirm]/`, `users/me/` | yes | Register response type wrong (F-47). Logout fails to revoke when access has expired (F-16). Change password revokes this device too (F-39) | M + B-01 | MOB-P03-003, -007, -009 |
| Student profile | `features/profile/api/profileApi.ts` | `students/profile/` GET/PATCH, `students/setup-profile/` POST, `education-stages/` | yes | Stages are unpaginated (array), which is correct | M | MOB-P07-001 |
| Subjects | `features/subjects/api/subjectsApi.ts` | `subjects/`, `users/subjects/` GET/POST, `users/subjects/{id}/` DELETE | yes | **Paginated: broken (F-01)**; bootstrap depends on it | M | MOB-P03-001, -002 |
| Projects | `features/projects/api/projectsApi.ts` | `projects/` CRUD, `archive/`, `restore/`, `activity/` | yes | List paginated (F-01); activity is an array (OK) | M | MOB-P04-004 |
| Sources | `features/sources/api/sourcesApi.ts` | `student-sources/` list/create (multipart)/detail/PATCH/DELETE, `process/`, `capabilities/`, `use-with-*` (unused) | yes | List paginated (F-01); upload content type (F-03); `download/` not used | M | MOB-P04-001…006 |
| Collections | `features/sources/api/sourceCollectionsApi.ts` | `student-source-collections/` CRUD, `{id}/sources/`, `capabilities/` | yes | List called without params, so page 1 only (F-26) | M | MOB-P04-006 |
| Study plans | `features/studyPlans/api/studyPlansApi.ts` | `study-plans/` CRUD, `{id}/tasks/`, `today/`, `week/?start_date` | yes | List and tasks paginated (F-01) | M | MOB-P06-006…010 |
| Study tasks | same | `study-tasks/{id}/` GET/PATCH, `complete/`, `skip/`, `reopen/` | yes | – | M | MOB-P06-007 |
| Quizzes | `features/quizzes/api/quizzesApi.ts` | `quizzes/` CRUD, `start/`, `archive/` (unused) | yes | List paginated (F-01); `start/` response shape seeded into the attempt cache (open question) | M | MOB-P06-001 |
| Quiz attempts | same | `quiz-attempts/` list (unused), detail, `answer/`, `submit/`, `result/`, `abandon/` | yes | No resume path used (F-14) | M (+ B-05 if no filter) | MOB-P06-001…004 |
| AI jobs | `features/aiJobs/api/aiJobsApi.ts` | `ai/capabilities/` (no consumer), `ai/jobs/` GET/POST, `ai/jobs/{public_id}/`, `cancel/`, `refresh/`, `feedback/` | yes | Status enum drift (F-09); task-name drift; `project` missing from payload (F-25); errors unmapped (F-10) | M + B-03/B-04 | MOB-P05-001…008 |
| Recommendations | `features/recommendations/api/*` | `recommendations/` list/detail, `mark-read/` | yes | List paginated (F-01) | M | MOB-P06-008, -011 |
| Summaries / transcriptions | `features/summaries`, `features/transcriptions` | list/detail | yes | Paginated; unreachable in V1 | deferred | MOB-P05-010 |
| Subscriptions | `features/subscriptions/api/subscriptionsApi.ts` | `subscriptions/me/`, `subscriptions/plans/` | yes | Handles an array; not refreshed after AI jobs (F-11) | M | MOB-P07-003 |
| Notifications | `features/notifications/api/notificationsApi.ts` | list, `unread-count/`, `{id}/mark-read/`, `mark-all-read/` | yes | List paginated (F-01), first 30 only (F-31) | M | MOB-P07-005 |
| Support | `features/support/api/supportApi.ts` | `support/tickets/` list/create/detail, `messages/`, `close/` | yes | Create response typed as detail (F-47); list paginated | M | MOB-P07-009 |
| Organizations | `features/organizations/api/organizationsApi.ts` | `organizations/join/preview/`, `join/confirm/`, `my/memberships/` | yes | – | M | MOB-P07-008 |
| Account deletion | `features/accountDeletion/*` | none wired; backend `DELETE users/me/` exists | – | Adapter always unavailable (F-19) | M + B-02 | MOB-P07-006 |
| Health | `services/api/healthApi.ts` | `health/` (falls back to `education-stages/`) | yes | Missing from the generated contract | B | B-06 |

## Backend product domains not in the mobile app

The generated contract also exposes the following domains: desk, mistakes, study groups, knowledge, journey, and class work/announcements/events/assignments. None has a mobile client today.

[Phase 07](07_ACCOUNT_SUPPORT_AND_ORGANIZATIONS.md#future-classroom-capabilities) explains why they stay deferred for V1. Mistake review is the exception. The backend already registers `mistakes/` (viewset), `mistakes/review-queue/` and `mistakes/flashcards/review/` (`apps/mistakes/urls.py:7-11`), so it is a candidate for Phase 06 (MOB-P06-012). Its serializers and the student permission still need review first.

## AI job public contract (Django)

| Element | Backend | Mobile today | Target (Phase 05) |
|---|---|---|---|
| Create | `POST ai/jobs/`. Returns 202 when it creates a job, or 200 when it reuses an identical recent one. The server derives the idempotency key from user, task, project, source/collection, input and parameters; `force` bypasses it | Posts without `project` or `force`; relies on server dedup | Send `project` once D-03 is decided; keep server dedup; disable the button until the response arrives |
| Status | `created, queued, submitted, processing, validating, output_ready, materializing, completed, failed, canceled` (`apps/ai_integration/models.py:28-38`) | Missing `output_ready`, `materializing` | Exhaustive mapping with a safe fallback |
| Progress | `progress_stage`: `queued, preparing, retrieving, generating, validating, finalizing, completed, failed, canceled` | Ignored | Drive the step display from `progress_stage`, falling back to `status` |
| Errors | `ai_service_disabled` (503); `character_not_allowed`, `character_limit_reached`, `ai_request_limit_reached` (403); `too_many_sources`, `source_not_ready`, `project_not_active`, … (400) | All shown as one generic message | Per-code Arabic copy and actions ([05](05_AI_CHARACTERS_AND_JOB_LIFECYCLE.md#ui-states-and-copy)) |
| Capabilities | Global `ai/capabilities/` (not plan-aware); per source/collection `capabilities/` with `{available, actions, message}` | Uses the per-source variant only | Keep per-source; use global `service_enabled` for the hub banner |
| Result | `result_type` + `result_id` for study_plan, quiz, recommendation (summary/transcription in later scope) | Routed by `aiJobRouter.ts`, plus the raw JSON dump | Route only; never render `result_payload` |
| Feedback | `POST feedback/` (409 unless completed) | Yes/no only; local "submitted" flag | Keep yes/no and add optional comment ≤ 500 chars; read submitted state from the job if B-03 exposes it |
| No token stream | Polling only | Polling (2 s → 10 s back-off) | Keep polling; no chat UI |

## Backend dependencies

These are proposed. None is implemented here. Each one needs its own backend change, review and deployment.

| ID | Dependency | Why mobile needs it | Blocking? | Linked task |
|---|---|---|---|---|
| B-01 | Allow `auth/logout/` to blacklist a refresh token without a valid access token (authenticate by the refresh token itself) | Otherwise sign-out after 30 min idle leaves the refresh token usable (F-16) | No: mobile clears local state regardless. It is a security improvement | MOB-P03-007 |
| B-02 | Require re-authentication (password or recent login) for `DELETE users/me/`, and document what is deleted or retained | Account deletion must not be one tap away for anyone holding a stolen access token | Yes, for MOB-P07-006 | MOB-P07-006 |
| B-03 | Remove `provider_account`, `model_name`, token counts and `cost_usd` from the student-facing AI job serializer (F-36); optionally expose `feedback_submitted` | Privacy and commercial data; honest feedback state | No (mobile simply ignores the fields) | MOB-P05-004 |
| B-04 | Confirm the `project` rule for AI jobs: inherit from the source, or a per-student default project | Mobile has no project context (F-25) | Yes, for MOB-P04-004 / MOB-P05 payload change | D-03 |
| B-05 | ~~Find a student's in-progress attempt for a quiz~~ **Already exists:** `quiz-attempts/?quiz=<id>&status=<status>` filters by quiz and status (`apps/quizzes/views.py:257-267`). No backend change; mobile only needs to call it | Resume instead of always starting a new attempt (F-14) | No | MOB-P06-001 |
| B-06 | Add `health/` to the generated mobile contract; fix the 429 `code` description (`rate_limited`) | Contract test accuracy | No | MOB-P03-003 |
| B-07 | Minimum supported client version signal (response header or endpoint) | Forced-update notice after breaking API changes | No, for V1 | MOB-P09-002 |
