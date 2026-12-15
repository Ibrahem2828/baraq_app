# Phase 00: Baseline and current-state audit

Part of the [mobile professionalization plan](README.md). The finding IDs used across the package (`F-01`…) are defined here. Per-screen detail is in [SCREEN_AND_ROUTE_MATRIX.md](SCREEN_AND_ROUTE_MATRIX.md). Per-endpoint detail is in [FEATURE_AND_API_MATRIX.md](FEATURE_AND_API_MATRIX.md).

Status: the audit is **complete as a document**. Its remaining runtime questions are listed in §9 and are not marked resolved.

## 1. Objective and learner benefit

Find out what is broken or confusing today before anyone redesigns it. A student benefits from this phase only indirectly: it stops the team from polishing screens while the data underneath them may be empty or wrong.

## 2. Evidence classes

| Class | Meaning |
|---|---|
| **runtime-verified** | Observed by running something for this plan on 2026-12-15 (local commands only) |
| **code-supported** | Read in the source at the revision below, with file:line |
| **historical** | From dated QA or release records; may not hold for the current revision |
| **hypothesis** | Code points to it, but a device or API run is needed |
| **blocked** | Cannot be checked without access the plan did not have |

No emulator, device, staging API or production account was used for this plan.

## 3. Repository baseline

| Item | Value |
|---|---|
| Repository | `D:\baraaq\code\current\Baraq-App` (Expo/React Native student app; **not** the Next.js student web or its Capacitor build) |
| Checked-out branch | `fix/phase0-20261214` |
| HEAD | `9456694` "fix: keep the session on transient refresh errors; stop logout resurrection" |
| Base release branch | `mobile/android-release-20261206` at `3aa904b` (HEAD is one commit ahead) |
| Working tree | clean before this plan; the only change is the new `docs/mobile-professionalization/` folder |
| Git remote | **none configured**: the Phase 0 commit exists only on this disk (see [D-09](DEPENDENCIES_AND_DECISIONS.md#d-09-mobile-repository-remote)) |
| Stack | Expo 54, React Native 0.81.5, React 19, TypeScript, React Navigation (native-stack + bottom-tabs), Axios, TanStack Query, Zustand, React Hook Form + Zod, expo-secure-store, Reanimated |
| App identity | `com.baraq.app`, version 1.0.1, `versionCode` 2 in `app.json`, EAS `appVersionSource: remote` |
| Production API | `https://api.baraqapp.com` (`eas.json` production profile, `.env.example`); endpoint builders add `/api/v1` (`src/config/api.ts`) |
| Related backend | `D:\baraaq\code\current\Baraaq_back\backend`. The live backend image is `0a86642` (dashboard closeout baseline, 2026-12-15). Its list renderer is identical to the checked-out source (`apps/common/renderers.py:27-37`) |

## 4. Architecture in one page

```text
App.tsx
 ├─ forces RTL (I18nManager.forceRTL, reloads once in release builds)
 ├─ QueryClientProvider (staleTime 30 s, retry 1, no focus refetch)
 ├─ OfflineBanner (global, NetInfo)
 ├─ useAIJobsLifecycle()  ← polls tracked AI jobs, mounted outside auth gating
 └─ RootNavigator  (chosen by useAppBootstrap status)
      ├─ Splash / BootstrapError
      ├─ Onboarding           (before login)
      ├─ Auth stack           Login · Register · VerifyEmail · ForgotPassword · ResetPassword
      └─ App stack (48 registered routes)
           └─ MainTabs        Home · Plans(خطتي) · Quizzes(فاحص) · Library(مكتبتي) · Account(حسابي)
                + AppShell's floating CharacterBottomBar (Khota · Fahes · Rasheed) on 49 screens

Network: apiClient (axios, 20 s, Bearer, X-Request-ID, GET-only retry, single-flight refresh)
         → https://api.baraqapp.com/api/v1/...  (Django only; no AI-service or admin calls)
State:   TanStack Query (server data) · Zustand authStore/appStore/themeStore · SecureStore (tokens, onboarding, active AI jobs)
```

The app talks only to Django. A grep for internal paths, `ai-api`, admin routes, webhooks and hard-coded origins found none (code-supported).

## 5. Inventory summary

| Kind | Count | Detail |
|---|---|---|
| Root routes | 4 | Splash, Onboarding, Auth, App |
| Auth routes | 5 | [matrix](SCREEN_AND_ROUTE_MATRIX.md#auth-stack) |
| Tabs | 5 | Home, Plans, Quizzes, Library, Account. Each also exists as a stack route |
| App stack routes typed | 55 | `src/navigation/types.ts` |
| App stack routes registered | 48 | 6 gated off by `featureFlags.kholasa/sada = false` (Kholasa, Summaries, SummaryDetails, Sada, Transcriptions, TranscriptionDetails); `AccountDeletion` is registered nowhere |
| Feature modules | 21 | `src/features/*` |
| API modules | 16 files | [API matrix](FEATURE_AND_API_MATRIX.md) |
| Shared component families | 10 folders + `src/design` | [migration map](DESIGN_COMPONENT_MIGRATION_MAP.md) |
| Unit test files | 37 | None for quiz, study-plan, source, project or character screens |
| Device E2E | 2 Maestro flows | onboarding; auth smoke that stops after sign-in |

## 6. Diagnostics run for this plan

Working directory `D:\baraaq\code\current\Baraq-App`, Node from the local toolchain, Windows, 2026-12-15, HEAD `9456694`.

| Command | Result | Class |
|---|---|---|
| `npm run typecheck` | exit 0 (4.5 s) | runtime-verified |
| `npm run lint` (`--max-warnings=0`) | exit 0 | runtime-verified |
| `npm test` | **37 suites / 148 tests passed** | runtime-verified |
| `npm run test:release-config` | 5 / 5 passed | runtime-verified |
| `npm run security:scan` | exit 0 | runtime-verified |
| `EXPO_PUBLIC_APP_ENV=production EXPO_PUBLIC_API_BASE_URL=https://api.baraqapp.com npm run release:validate` | "Release configuration is valid for production." | runtime-verified |
| `npx expo-doctor`, `npm audit` | **not run**: both query online services | – |
| `npm run export:android`, emulator, device | **not run**: no build was needed to plan; device journeys are blocked anyway (F-05) | blocked |

What the passing suite does **not** prove: the tests mock list responses in the old nested `{count, results}` shape (`src/hooks/__tests__/useAppBootstrap.test.ts:83`). Nothing tests the real envelope. Green tests therefore coexist with F-01.

## 7. Historical evidence reconciled

| Record | What it says | Reconciliation with `9456694` |
|---|---|---|
| `docs/release/RELEASE_STATUS.md` | NO-GO; 10 suites / 42 tests; expo-doctor 18/18 | Test counts are stale (now 37/148). NO-GO still holds: none of its blocked gates were cleared |
| `D:\baraaq\docs\expo-android-qa-20261206\EXPO_ANDROID_QA_HANDOVER_EN.md` | Offline emulator QA of `c50094b`: onboarding, auth validation, Back, offline messages pass; **all logged-in journeys blocked**; debug-signed APK | `c50094b` is an ancestor of HEAD (10 commits earlier). The later commits touch auth keyboard handling, organization join and session refresh. The layout findings still apply (F-02) |
| Its screenshots, e.g. `final-registration.png` | Arabic labels and the page heading at the **left** edge; field icons on the left | Explained by the RTL double reversal (F-02); the code has not changed since |
| `D:\baraaq\artifacts\android\README.md` | Expo source selected at `3aa904b`; QA APKs "NOT-FOR-RELEASE" | Consistent |
| Workspace memory, 2026-10-27 / 11-01 | Students download a **Capacitor** APK (`com.baraq.app`, versionCode 10000) from `baraqapp.com/download`; the owner decided against Google Play | Conflicts with Expo's versionCode 2 and its unknown signing key (F-04). Must be re-verified (MOB-P09-001) |

## 8. Findings

Severity:
- **P0:** blocks core use or a release.
- **P1:** a student hits it in a normal session or it misleads them.
- **P2:** quality, consistency or maintainability.

Every finding maps to a task in a phase file.

### P0

| ID | Finding | Evidence | Class | Task |
|---|---|---|---|---|
| F-01 | **Every paginated list is read wrongly.** Django flattens DRF pages into `{success, data:[…], meta:{count,next,previous}}` (`apps/common/renderers.py:27-37`; identical in live `0a86642`, present since the backend's first commit on 2026-09-05). Mobile `unwrapEnvelope` returns `data` and drops `meta` (`src/services/api/responseNormalizer.ts:37-38`), yet about 20 call sites read `.results`/`.count`/`.next` (e.g. `HomeScreen.tsx:69-75`, `SourcesScreen.tsx:77-83`, `QuizListScreen.tsx:49`, `StudyPlansScreen.tsx:56`, `NotificationsScreen.tsx:69`). `useAppBootstrap.ts:60` evaluates `userSubjects.count ?? userSubjects.results.length` on an array, which throws, so **every signed-in student with a completed profile would land on the bootstrap error screen** | code-supported; not runtime-verified because no logged-in run was ever possible (F-05) | MOB-P03-001, -002, -003 |
| F-02 | **Layout is mirrored twice.** `App.tsx:23-28` forces native RTL, which already mirrors `row` and swaps `textAlign`. `src/config/rtl.ts:18-19` then returns `row-reverse` (198 uses) and `getTextAlign` returns `right`. Rows, icons, labels and headings render left-to-right | code-supported + historical screenshot `final-registration.png` | MOB-P02-002 |
| F-03 | **Source upload likely sends JSON, not multipart.** Both axios instances default `Content-Type: application/json` (`apiClient.ts:32-35`); `uploadStudentSource` posts `FormData` without overriding it (`sourcesApi.ts:47-67`). Axios serializes FormData to JSON in that case, so the file part is lost. Uploads of up to 25 MB also share the global 20 s timeout (`constants.ts:2`) | hypothesis (strongly code-supported) | MOB-P04-001, -002 |
| F-04 | **The Expo app cannot update the Android app students already have.** The live download is a Capacitor APK with the same package, versionCode 10000 and a web-repo key. Expo builds are versionCode 2 with EAS-managed credentials | historical; re-verify | D-01, MOB-P09-001, -002 |
| F-05 | **No logged-in journey has ever run against a real API.** Every QA record blocks at sign-in (no staging, no test account) | historical | MOB-P09-003…006 |

### P1

| ID | Finding | Evidence | Class | Task |
|---|---|---|---|---|
| F-06 | Two bottom navigation surfaces at once. On all five tab screens the 96 dp floating `CharacterBottomBar` (`AppShell.tsx:36,99-112`) sits above the tab bar. "فاحص" is a tab (QuizList) **and** a character (Fahes screen), leading to different screens; Plans and Khota overlap. The bar's active highlight is lost inside tabs (`characters.ts:80-102` keys stack names) | code-supported | MOB-P01-001…004 |
| F-07 | Duplicate routes. Home, StudyPlans, QuizList, Sources and Settings are both tabs and stack routes; `navigate("Home")` etc. pushes a second copy without the tab bar (`AppHeaderMenu.tsx:73`, `RasheedScreen.tsx:169`, `QuizResultScreen.tsx:178`, `SourceDetailsScreen.tsx:69`) | code-supported | MOB-P01-005 |
| F-08 | Internal data reaches learners: raw `JSON.stringify(result_payload)` on the AI progress screen (`AIJobProgressScreen.tsx:28-36,125-130`); raw server `error_message`, `processing_error`, MIME types, `quiz.status`, `user.role`, support `category`, unmapped `event_type`; developer wording "الباك" (`StudyPlanDetailsScreen.tsx:237`, `CollectionDetailsScreen.tsx:42`); "MVP Beta"/"Baraq Home"/"Design System Preview" | code-supported | MOB-P02-013, MOB-P05-004 |
| F-09 | AI status drift. Backend statuses include `output_ready` and `materializing` (`apps/ai_integration/models.py:28-38`); mobile `AIJobStatus` lacks them, so labels go blank. `progress_stage` is ignored. Read types use legacy task names | code-supported | MOB-P05-001, -002 |
| F-10 | AI create failures collapse into one message. `AppError` is a plain object, but `SourceUseScreen.tsx:60` checks `instanceof Error`. No mapping of `character_limit_reached`, `ai_request_limit_reached`, `character_not_allowed`, `ai_service_disabled`, `source_not_ready`, `project_not_active`, `too_many_sources` | code-supported | MOB-P05-003, MOB-P03-006 |
| F-11 | Nothing refreshes after an AI job completes: quizzes, plans, recommendations and subscription usage stay stale until a manual refresh (`aiJobsQueries.ts:30-33`; `refetchOnWindowFocus: false`) | code-supported | MOB-P05-007 |
| F-12 | Job tracking never gives up. Poll errors, including 403/404, reschedule every 5 s forever (`useAIJobsLifecycle.tsx:64-71`). Storage key `BARAQ_ACTIVE_AI_JOBS` is not user-scoped. The lifecycle mounts before session restore | code-supported | MOB-P05-005 |
| F-13 | No real retry or safe cancel: "إعادة المحاولة" on a failed job only goes back (`AIJobProgressScreen.tsx:124`); cancel has no confirmation | code-supported | MOB-P05-006 |
| F-14 | Quiz answers can be lost. Text answers are saved only on Next/Previous/Submit. Back, background or kill loses them. In-progress attempts are never resumed (`QuizDetails` always starts a new one). Submit is not locked during the pre-submit save, and the timer auto-submit can race a manual submit (`QuizSolveScreen.tsx:104-106,131-211`) | code-supported | MOB-P06-001…004 |
| F-15 | `QuizCreate` defaults to `generation_type: "manual"` with no way to author questions, and offers no source (`QuizCreateScreen.tsx:146`). This duplicates the Fahes AI path | hypothesis (empty quiz) | MOB-P06-005, D-05 |
| F-16 | Logout may leave the refresh token valid. `LogoutView` requires a valid access token (`apps/users/views.py:167-177`) and mobile sends it with `skipAuthRefresh` (`authApi.ts:11`). After 30 min idle the server answers 401 and nothing is revoked | code-supported | MOB-P03-007, B-01 |
| F-17 | No offline entry. A network or 5xx error during `restoreSession` sends a user with valid tokens to the bootstrap error screen (`useAppBootstrap.ts`; `useAuth.ts:174-179`) | code-supported | MOB-P03-004 |
| F-18 | Bootstrap re-runs remount the whole app navigator (Splash flash, lost stack) on login, profile completion and subject changes (`useAppBootstrap.ts:78,82`; `RootNavigator.tsx:81` `key={status}`) | code-supported | MOB-P03-005 |
| F-19 | Account deletion does not exist for students: the route is unregistered and the adapter always throws (`accountDeletion/service.ts:7-13`), while the backend offers `DELETE /users/me/`. This is a likely store-policy gap | code-supported / hypothesis (policy) | MOB-P07-006 |
| F-24 | AppShell's bottom inset applies only to scrolling screens (`AppScreen.tsx:70-99`). On non-scrolling screens the character bar covers content, including the send/close buttons on support ticket screens | code-supported | MOB-P02-005, MOB-P01-002 |
| F-25 | Projects are an island. There is no current-project context. Uploads from a project do not pass it (`ProjectDetailsScreen.tsx:142`). AI job payloads never send `project`, which the backend requires unless it can inherit one from the source (`apps/ai_integration/serializers.py:91-99`) | code-supported / hypothesis (rejection) | MOB-P04-004, D-03 |
| F-26 | Lists show only page 1: collections (no params), projects, plans, quizzes, notifications, recommendations | code-supported | MOB-P03-002, MOB-P04-006, MOB-P06-008 |
| F-28 | Week plan shows at most 3 tasks per day with no "more" (`WeekPlanScreen.tsx:168`). Its empty state traps navigation. It shows raw ISO dates. "تخطي" yields "مؤجلة". The `todayPlan` key has no date | code-supported | MOB-P06-006, -007 |
| F-30 | Onboarding dead ends: the ProfileSetup empty state promises a skip that doesn't exist; an empty subject catalog renders as an error with no action | code-supported | MOB-P03-008, MOB-P07-002 |
| F-34 | No contract test; feature screens untested | code-supported | MOB-P03-003 |

### P2

| ID | Finding | Evidence | Task |
|---|---|---|---|
| F-20 | Legal pages contain placeholder dates `[أدخل التاريخ هنا قبل النشر]` (`PrivacyPolicyScreen.tsx:59`, `TermsScreen.tsx:65`); About says "MVP Beta" | code-supported | MOB-P07-007 |
| F-21 | No Arabic font bundled (`src/config/fonts.ts`, empty `assets/fonts`); negative/positive letterSpacing applied to Arabic (`typography.ts`, `AppText.tsx:54`) | code-supported | MOB-P02-007 |
| F-22 | Font scaling unbounded (0 uses of `maxFontSizeMultiplier`); fixed 11 dp label in the character bar | code-supported | MOB-P02-007, MOB-P08-006 |
| F-23 | Accessibility gaps: identical labels on colour swatches; `selected` state on the wrong element; three unlabelled Pressables; subject pickers without selected state | code-supported | MOB-P02-012 |
| F-27 | Source processing status never refreshes; "Open file" shows "سيتوفر قريبًا" | code-supported | MOB-P04-003, -005 |
| F-29 | Dead or placeholder controls: "تعديل الخطة سيضاف لاحقًا"; static Rasheed tips; hard-coded "متاح" status; "أعد الاختبار" copy without a retake button | code-supported | MOB-P05-008, MOB-P06-004 |
| F-31 | Notifications: first 30 only; opening a result is blocked if mark-read fails | code-supported | MOB-P07-005 |
| F-32 | TanStack `onlineManager`/`focusManager` not wired to NetInfo/AppState: no refetch on reconnect or foreground | code-supported | MOB-P08-001 |
| F-33 | Long lists rendered with `ScrollView` + `.map` and staggered fade-in | code-supported | MOB-P08-002 |
| F-35 | `README.md:9` documents `https://api.barraq.xn--mgbaab0cxheq.tech`; `eas.json` and `.env.example` use `https://api.baraqapp.com` | code-supported | MOB-P03-010 |
| F-36 | Backend `AIJobSerializer` exposes `provider_account`, `model_name`, token counts and `cost_usd` to students (`apps/ai_integration/serializers.py:155-156`) | code-supported | B-03 |
| F-37 | Edit screens `replace` into Details, leaving duplicates in the stack; deletes invalidate the deleted detail query and refetch a 404 | code-supported | MOB-P04-007 |
| F-38 | EditProfile runs two mutations in sequence and can half-apply | code-supported | MOB-P07-001 |
| F-39 | Change password revokes all refresh tokens, including this device's, so the student is silently signed out about 30 min later | code-supported | MOB-P03-009 |
| F-40 | Dead components and an unused native dependency (`lottie-react-native`) | code-supported | MOB-P02-001 |
| F-41 | Search on Projects and StudyPlans fires a request per keystroke | code-supported | MOB-P08-003 |
| F-42 | Support: raw category, duplicated error text, close without confirmation, create response typed wrongly | code-supported | MOB-P07-009 |
| F-43 | CharactersHub copy says the server decides availability, but the list is static; global `ai/capabilities/` query has no consumer | code-supported | MOB-P05-008 |
| F-44 | A missing `EXPO_PUBLIC_API_BASE_URL` throws at module load (crash, not an error screen); staging/preview rely on EAS environment variables not visible in the repo | code-supported / hypothesis | MOB-P03-010, MOB-P09-003 |
| F-45 | Entrance animation runs twice (AppShell and AppScreen both wrap `AnimatedScreen`) | code-supported | MOB-P02-004 |
| F-46 | The 220 dp character hero heads every character screen; on 360×640 dp the first action is likely below the fold | hypothesis | MOB-P02-008 |
| F-47 | Type drift: register response; support-ticket create response | code-supported | MOB-P03-003 |
| F-48 | Upload has no progress, cancel or background handling | code-supported | MOB-P04-002 |
| F-49 | A poll in flight during logout can re-track a job after the clear | hypothesis | MOB-P05-005 |
| F-50 | The reset-password deep link cannot resolve while signed in or before onboarding (the Auth stack is not mounted) | hypothesis | MOB-P03-011 |

### Checked and rejected

- "A new user's profile request returns 404 and breaks bootstrap." The backend uses `get_or_create` (`apps/students/views.py:18,28`), so no 404 occurs.
- "Mobile invents progress percentages." No: `actualProgress` is never passed, and the screen says a percentage appears only if the server sends one.
- "The mobile calls internal or admin APIs." It does not.

## 9. Open runtime questions

Each is assigned to the task that will answer it.

| Question | Answered by |
|---|---|
| Does bootstrap actually fail for a set-up student against the live API (F-01)? | MOB-P03-001 contract test, then MOB-P09-006 on staging |
| Is the uploaded file dropped (F-03)? | MOB-P04-001 network capture against a local backend |
| What does the live download manifest say (F-04)? | MOB-P09-001 |
| How do F-02 fixes look on device, including Arabic/Latin mixed lines? | MOB-P02-002 screenshot protocol |
| Does `quizzes/{id}/start/` return an attempt or a quiz snapshot (cache seeding at `quizzesQueries.ts:111`)? | MOB-P06-001 |
| Which characters are enabled in production (`/ai/capabilities/`)? | MOB-P05-008 with a test account |

## 10. Prioritization rationale

F-01 and F-05 together mean the app has very likely never worked for a returning student, and no one has seen it fail. Fixing the data layer and proving it against a real API (Phases [03](03_AUTH_BOOTSTRAP_AND_API_RELIABILITY.md) and [09](09_DEVICE_QA_AND_RELEASE_READINESS.md)) is worth more than any visual work. F-02 is next, because every visual review is meaningless while layout is mirrored. Navigation (F-06/F-07) comes after that, then the AI and learning flows. The full order is in [PRIORITIZED_BACKLOG.md](PRIORITIZED_BACKLOG.md).

## 11. Exit gate

- [x] Inventory and findings written (this file and the two matrices)
- [ ] Open runtime questions answered: assigned to later phases (planned)

## 12. Handoff prompt

> Use `docs/mobile-professionalization/00_CURRENT_STATE_AUDIT.md` as the baseline. Before changing code for any finding, re-check its file:line at the current HEAD: line numbers are from `9456694`. Do not change product code under this phase; open questions are answered by the tasks named in §9.
