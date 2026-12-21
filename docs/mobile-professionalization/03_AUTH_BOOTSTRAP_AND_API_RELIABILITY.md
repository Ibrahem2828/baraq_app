# Phase 03: Authentication, bootstrap and API reliability

Part of the [mobile professionalization plan](README.md). Shared references: [API matrix](FEATURE_AND_API_MATRIX.md), [acceptance matrix](ACCEPTANCE_AND_TEST_MATRIX.md), [decisions](DEPENDENCIES_AND_DECISIONS.md).

Status of every task: **PLANNED**.

## 1. Objective and learner benefit

A returning student opens the app and lands in it. A temporary outage never signs them out, and a lost connection never leaves them on a dead error screen. And the data on every list is the data the server sent. This phase is the critical path: until list responses are read correctly, no later phase can be verified (F-01).

## 2. Current behaviour

| Area | State | Evidence | Class |
|---|---|---|---|
| List responses | `unwrapEnvelope` returns `value.data` for `{success,data,meta}` and discards `meta`. About 20 callers read `.results`/`.count`/`.next` from what is then a bare array | `src/services/api/responseNormalizer.ts:37-38`; `subjectsApi.ts:25-45`; backend `apps/common/renderers.py:27-37` | code-supported |
| Bootstrap | `userSubjects.count ?? userSubjects.results.length` on an array throws, so `status = "error"` for set-up students | `src/hooks/useAppBootstrap.ts:60,71-73` | code-supported |
| Tests | Mocks use the nested shape, so the suite passes (37 suites / 148 tests, run 2026-12-15) | `useAppBootstrap.test.ts:83` | runtime-verified (suite), code-supported (mock) |
| Offline start | Network or 5xx during `restoreSession` → `error`, even with valid tokens | `useAppBootstrap.ts`; `useAuth.ts:174-179` | code-supported |
| Re-runs | Any change to auth, subject completion or profile re-runs bootstrap; the splash flashes and the navigator remounts (`key={status}`) | `useAppBootstrap.ts:78,82`; `RootNavigator.tsx:81` | code-supported |
| Refresh | Single-flight promise; session-generation guard; clears the session only on a rejected refresh token (the Phase 0 fix, commit `9456694`) | `apiClient.ts:59-118,184-186`; `services/auth/refreshErrors.ts` | code-supported |
| Logout | Waits for pending rotation, revokes the newest refresh token, always clears local state and `queryClient` | `useAuth.ts:101-121`; `sessionCleanup.ts:20-36` | code-supported |
| Server revocation | `LogoutView` needs a valid access token; mobile sends `skipAuthRefresh`, so after the 30 min access lifetime nothing is revoked | `apps/users/views.py:167-177`; `authApi.ts:11`; `config/settings.py:355` | code-supported |
| Change password | The backend revokes all refresh tokens, including this device's | `apps/users/serializers.py:122` | code-supported |
| Deep link | Only `baraq://reset-password?uid&token`; the Auth stack is not mounted when signed in or before onboarding | `deepLinks.ts`; `RootNavigator.tsx:18-33,73-80` | code-supported / hypothesis |
| Error text | `normalizeApiError` passes server `detail`/`message` through; screens check `instanceof Error` on a plain object | `errorNormalizer.ts:100-106`; `SourceUseScreen.tsx:60` | code-supported |
| Base URL | Missing variable throws at module load; README shows another domain | `env.ts:20-22`; `README.md:9` | code-supported |
| Contract test | None. `apiRoutes.test.ts` checks prefixes and two literals | audit F-34 | code-supported |
| Query client | `staleTime` 30 s, `retry: 1`, no focus refetch, no `onlineManager` | `services/queryClient.ts` | code-supported |

## 3. Target behaviour

- **Before:** a student with a set-up profile signs in and sees "تعذر تحميل التطبيق".
  **After:** they land on Home with today's tasks.
- **Before:** the phone is in airplane mode at launch; the app shows a bootstrap error even though the tokens are valid.
  **After:** the app opens on Home with the last cached data and an offline banner, and re-checks the session when the connection returns.
- **Before:** the student signs in, finishes profile setup, and the whole app flashes the splash and loses its stack.
  **After:** the Setup flow ends with a normal navigation reset to the tabs, without a splash.

### Bootstrap state machine (target)

```mermaid
stateDiagram-v2
  [*] --> loading
  loading --> unauthenticated: no tokens
  loading --> checking: tokens found
  checking --> ready: profile + subjects ok
  checking --> needs_profile_setup: profile incomplete
  checking --> needs_subject_selection: no subjects
  checking --> ready_offline: network/5xx + cached identity
  checking --> error: network/5xx + no cache
  checking --> unauthenticated: refresh token rejected
  ready_offline --> checking: connection restored
  error --> loading: retry
  ready --> unauthenticated: logout / session revoked
```

`ready_offline` shows the app with an offline banner. It requires a cached identity (user id and profile-complete flag) in SecureStore, saved on the last successful bootstrap, and scoped to that user.

## 4. Scope

In scope:
- the response and pagination normalizer
- bootstrap
- token lifecycle
- logout
- error copy
- base URL and documentation
- a contract test
- the deep link
- request and retry policy

Out of scope:
- Server changes (B-01 is optional)
- screen redesign
- new auth methods (social login, biometrics)

## 5. Entry prerequisites

None. This is the first phase to implement. A local Django at the live revision, with synthetic data, is enough (D-06 fallback).

## 6. Tasks

| ID | Task | Effort |
|---|---|---|
| MOB-P03-001 | **Pagination normalizer.** Add `unwrapList<T>(response): { results: T[]; count: number; next: string \| null; previous: string \| null }` in `responseNormalizer.ts`. It reads `data` and `meta`, and also accepts a bare array (unpaginated routes) and the legacy `{count,results}` (tests, older servers). Keep `unwrapEnvelope` for detail responses | S |
| MOB-P03-002 | Migrate every paginated API function to `unwrapList` and fix the ~20 call sites (list in the [API matrix](FEATURE_AND_API_MATRIX.md#endpoints-by-feature)): subjects, user subjects, projects, sources, collections, plans, tasks, quizzes, notifications, tickets, recommendations, summaries, transcriptions. Replace `.next`-based "load more" with `useInfiniteQuery` where a screen pages | M |
| MOB-P03-003 | **Contract test.** A Jest test loads a vendored copy of `mobile_api_contract.json` (copied with a script from the backend repo, with its commit recorded) and asserts: (a) every `apiRoutes` entry matches a contract route and method; (b) a recorded real-shape fixture for each list endpoint (`{success,data,meta}`) round-trips through `unwrapList`; (c) the error envelope fixture maps to the expected `AppError`. Also fix the register and support-ticket-create response types | M |
| MOB-P03-004 | **Offline start.** Persist a minimal cached identity on successful bootstrap. On network/5xx during `restoreSession` with a cached identity, enter `ready_offline`. Wire `onlineManager` to NetInfo so the check repeats on reconnect. Keep `BootstrapErrorScreen` for no-cache cases, with copy that distinguishes "no connection" from "server problem" | M |
| MOB-P03-005 | **Stop the remount.** Replace `key={status}` and the profile/subject re-run with explicit transitions: Setup screens end with `navigation.reset` to `MainTabs`. Bootstrap runs on launch and on login/logout only. Remove the dead second branch in `useAppBootstrap.ts:61-69` | M |
| MOB-P03-006 | **Error copy.** Make `AppError` a real `Error` subclass (keeping the fields). Add `errorMessageFor(error)` (proposed `src/services/api/errorCopy.ts`) mapping `code` and `backendCode` to Arabic text and an optional action. Stop displaying server text; keep it in `reportError`. Start with the codes in the [AI table](05_AI_CHARACTERS_AND_JOB_LIFECYCLE.md#ui-states-and-copy) | M |
| MOB-P03-007 | **Logout revocation.** If the logout call returns 401, still clear locally (already true) and record a `logout_unrevoked` metric. If B-01 ships, send the refresh token alone. Document the gap in `docs/release/PRIVACY_DATA_INVENTORY.md` until then | S (+B-01) |
| MOB-P03-008 | Onboarding dead ends: a skip action for ProfileSetup that is honest about what it skips; the "no subjects in catalog" state as an empty state with a retry; prefill ProfileSetup when editing; catch `mutateAsync` rejections in the form handler | S |
| MOB-P03-009 | **Change password.** After success, sign out locally with the message "تم تغيير كلمة المرور. سجّل الدخول من جديد." (the backend revokes the tokens anyway), or send this device's `refresh` so the backend can keep it, whichever the backend contract allows. Show one error, not two | S |
| MOB-P03-010 | **Configuration.** Show a configuration-error screen instead of throwing at import time when `EXPO_PUBLIC_API_BASE_URL` is missing. Correct `README.md` to `https://api.baraqapp.com`. Add a `release:validate` check that preview and staging builds have an API origin from the EAS environment | S |
| MOB-P03-011 | **Reset deep link.** Mount the reset-password route in a place that resolves for signed-out users who have not finished onboarding, and show a clear message to a signed-in user ("سجّل الخروج أولًا لإعادة تعيين كلمة المرور") | S |
| MOB-P03-012 | Request hygiene: send a request id on refresh; disable Login's submit while pending (not only a ref); add a `retry` policy table in code: GET/HEAD/OPTIONS once, mutations never, uploads never automatically | S |

## 7. Affected modules

- **Existing:**
  - `src/services/api/{apiClient,responseNormalizer,errorNormalizer,types}.ts`
  - every `src/features/*/api/*.ts` and the screens that read `.results`/`.count`
  - `src/hooks/{useAppBootstrap,useAuth}.ts`
  - `src/navigation/RootNavigator.tsx`
  - `src/services/auth/*`
  - `src/config/env.ts`
  - `README.md`
- **Proposed:**
  - `src/services/api/errorCopy.ts`
  - `src/services/api/__tests__/contract.test.ts`
  - a vendored contract fixture under `src/services/api/__fixtures__/`
  - `scripts/sync-contract.mjs`

## 8. UI states and copy

| Situation | Arabic |
|---|---|
| No connection at launch with a cache | banner: "أنت غير متصل. نعرض آخر نسخة محفوظة." |
| No connection, no cache | "لا يوجد اتصال بالإنترنت. تحقّق من الشبكة ثم أعد المحاولة." |
| Server problem at launch | "الخدمة غير متاحة الآن. حاول بعد قليل." |
| Session ended | "انتهت جلستك. سجّل الدخول من جديد." |
| Wrong credentials | "البريد الإلكتروني أو كلمة المرور غير صحيحة." |
| Account not verified | "لم يتم تأكيد بريدك بعد." + "أدخل رمز التأكيد" |
| Configuration error | "إعدادات التطبيق غير مكتملة. تواصل مع الدعم." |

Accessibility: error screens move focus to the message; the retry button has a label that names the action.

## 9. Contracts and owners

| Change | Owner |
|---|---|
| `unwrapList` and pagination | mobile |
| Contract fixture copy + `health/` entry in the generated contract | mobile + backend (B-06) |
| Logout without an access token | backend (B-01), optional |
| 429 code `rate_limited` in the contract text | backend (B-06) |

## 10. Tests mapped to tasks

| Task | Verification |
|---|---|
| P03-001/002 | Contract test feeds `{success:true,data:[…],meta:{count,next,previous}}` through each list function and asserts `results`/`count`; `useAppBootstrap.test.ts` rewritten with the real shape. This test **must fail on `9456694`** before the fix (MOB-AT-030) |
| P03-003 | Fixtures cover list, detail, validation error, 401, 403, 404, 429 and 5xx (MOB-AT-031) |
| P03-004 | Jest: network error with cache → `ready_offline`; without cache → `error`; reconnect → `checking`. Emulator: airplane-mode launch (MOB-AT-032, device) |
| P03-005 | Jest + navigation test: finishing setup resets to tabs without rendering `Splash` (MOB-AT-033) |
| P03-006 | Unit: each backend code maps to its Arabic copy; unknown codes map to the generic copy |
| P03-007 | Existing `useAuth.logoutRefreshRace.test.ts` stays green; new case: logout 401 still clears locally |
| P03-010 | `npm run test:release-config` covers the missing-variable case |
| All | Local backend run: sign in as a seeded student with a complete profile; reach Home (MOB-AT-034) |

## 11. Acceptance criteria

- **Given** a seeded student with a complete profile and subjects, **when** they sign in against the real response shape, **then** Home loads and no bootstrap error appears.
- **Given** valid stored tokens and airplane mode, **when** the app launches, **then** Home appears with an offline banner, and the session is **not** cleared.
- **Given** a refresh token rejected with 401, **when** any request hits it, **then** the student returns to Login once, with the session-ended message.
- **Given** a temporary 503 on refresh, **when** a request needs a new access token, **then** the session stays and the request fails with the server-problem copy (existing behaviour, kept by tests).
- **Given** any list endpoint response with `meta.next` set, **when** the student scrolls to the end, **then** the next page loads.

## 12. Risks, rollout and rollback

- **Wide change surface** (about 20 call sites). Land `unwrapList` and the contract test first, then migrate one feature per commit.
- **Cached identity is sensitive.** Store only a user id and booleans in SecureStore, clear it in `clearLocalSession`, and never cache tokens elsewhere.
- **Backward compatibility:** `unwrapList` accepts the legacy shape, so the app works against an older or newer server.
- Rollback: per-commit revert. Offline start can be disabled by a constant, falling back to the current error screen.

## 13. Effort and dependencies

L, about 2–3 weeks. P03-001/002/003 are the critical path (about 1 week) and unblock Phases 04–07. P03-006, 008, 009, 010, 011 and 012 can run in parallel. Confidence: high. The shapes are read from source; a confirming run against a local backend is part of P03-003.

## 14. Exit gate

- [ ] Contract test fails before and passes after (planned)
- [ ] A real-shape login-to-Home test passes locally (planned)
- [ ] Offline launch keeps the session (planned)
- [ ] No server text shown to students (planned)

## 15. Handoff prompt

> Implement Phase 03 from `docs/mobile-professionalization/03_AUTH_BOOTSTRAP_AND_API_RELIABILITY.md` in `D:\baraaq\code\current\Baraq-App`. Begin with MOB-P03-003's failing test that uses the real `{success,data,meta}` shape, then MOB-P03-001/002. Do not weaken or remove existing refresh/logout tests. Do not call production; use a local backend at the live revision with synthetic accounts. Do not change screens' visuals. One commit per task; keep typecheck, lint and Jest green.
