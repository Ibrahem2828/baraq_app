# Mobile integration gap matrix

Review date 2026-12-27. See [mobile-route-map.md](mobile-route-map.md) for the 34 mobile frame groups and inventory including all 61 AppStack entries. Routes below use the /api/v1 prefix. Status describes source inspection and local checks. No live account or provider was exercised.

|Screen and route|Django endpoint or service|Initial gap and current result|
|---|---|---|
|Splash, Login, Register, VerifyEmail, ForgotPassword, ResetPassword|auth/login/, register, verify-email, resend-otp, password-reset and password-reset/confirm under auth/|Keep server identity, validation and recovery. Google sign-in has no mobile exchange endpoint or configured provider in this flow. Real delivery untested.|
|Onboarding, OnboardingPreview, ProfileSetup, EditProfile, SubjectsSelection|education-stages/, students/setup-profile/, students/profile/, subjects/, users/subjects/|Replaced legacy slides with a shared setup overview. Authenticated steps cover path, subjects, optional goal and completion. ProfileSetup and EditProfile save independent_curriculum separately, restore it on edit, and reject a save response that does not confirm the value. Stage and grade remain required.|
|Home, Projects, ProjectCreate, ProjectDetails, ProjectEdit|projects/, projects/{uuid}/, activity/, archive/, restore/ under project detail|Project creation and activity retained. Replaced global first-page selection with separately paged folders and sources scoped by project UUID.|
|Library, Sources, SourceUpload, SourceDetails, CollectionDetails|student-sources/, student-sources/{id}/, student-source-collections/|Upload with project or inherited folder, list, detail and delete. Guard against mismatched folders. Progress, cancellation and uncertain upload recovery direct users to check the library before retry. PDF, TXT, DOCX, PPTX, MP3, M4A and WAV. Picker uses the plan limit up to the 50 MiB server default, with a conservative 25 MiB fallback. Server configuration and content checks remain authoritative.|
|ProjectDetails, SourceUse, CollectionUse|source or collection capabilities, ai/jobs/|Conversation.tsx and WorkspaceTools.tsx show paged user prompts and completed summary or plan excerpts, with status, retry and progress links. Project, assistant and attachment filters apply before pagination. Task history is not a general chat service. Single-source page references open SourceDetails. Voice capture, direct page positioning and exact visual parity remain incomplete. The app has no recording dependency or enabled speech assistant in V1.|
|AIJobProgress, Summaries, SummaryDetails, TodayTasks, WeekPlan|ai/jobs/{uuid}/ and its refresh/ and cancel/ actions, summaries/, study-plans/today/, study-plans/week/|Retained status, recovery, summary and plan flows. Live worker completion, usage and offline recovery on device unverified.|
|Fahes, QuizList, QuizDetails, QuizSolve, QuizResult, Sada, Transcriptions, TranscriptionDetails, Rasheed, Recommendations, RecommendationDetails|quizzes/, transcriptions/, recommendations/, ai/capabilities/|Blocked by mobile V1 release flags. No entitlement or navigation bypass. Future layouts and execution unverified.|
|Account, Appearance|SecureStore and theme preference|English catalogue extended across routes and shared validation. Dates and numbers use the chosen locale. Some composed strings, legal text, server errors and fixed RTL styles remain Arabic. Native mirroring may require restart.|
|NotificationPreferences, Notifications|notifications/, unread-count/, mark-read/ and mark-all-read/ actions|New per-account device filter for AI, plans and subscriptions. Does not disable delivery or alter the server badge. No server delivery preferences endpoint.|
|Security, ChangePassword|users/me/, auth/change-password/, auth/refresh/, auth/logout/|Current session and logout. SecureStore, shared refresh promise, session generation guard and local cleanup preserved. No remote session list or targeted revocation API.|
|Subscription, SupportTickets, SupportTicketCreate|subscriptions/me/, subscriptions/plans/, subscriptions/wallet/, subscriptions/wallet/checkout/, subscriptions/wallet/receipts/, support/tickets/|WalletCard.tsx uses server quotes, pre-transfer draft, JPEG/PNG receipt, reference, retry, manual refresh and support. Receipt states are pending, rejected with reason, or approved and credited together.|
|All destinations|Native Android|Device parity, compact and large screens, keyboard overlap, focus, accessibility, safe areas and touch behavior remain unverified.|


## Contract and rollout notes

Apply students.0005_independent_curriculum and subscriptions.0011_cashcheckout before deploying the client. Only isolated test databases were migrated.

- students/setup-profile/ and students/profile/ accept optional independent_curriculum, a trimmed string up to 100 characters. A non-empty value selects independent study. An empty string clears it. Omission preserves it. Existing specialization values cannot be reliably classified and were left intact.
- GET ai/jobs/ accepts project (public UUID), character and positive source or collection IDs. With a project and transcript=1 the caller's Khulasa and Khuta rows can include prompt and answer. Only a completed result supplies answer text. For a completed single-source job, source_pages contains at most twelve positive page numbers, excludes citations explicitly naming another source and never exposes provider links. The full result remains behind AIJobProgress. Creation validates the project against the attachment.
- GET subscriptions/wallet/ includes nullable checkout. POST subscriptions/wallet/checkout/ accepts action=start with quote or action=cancel with the current checkout reference. An owner has one current pre-transfer draft. Repeating start for an open quote returns that draft. Starting after closure replaces it. Withdrawn or repriced quotes expire on server revalidation. There is no configured elapsed-time policy. A checkout reference is distinct from the actual Sham Cash transfer reference.
- New clients attach checkout to the multipart receipt. The server validates owner, open state, quote and identifier under the user lock. Existing receipt submissions without this optional field retain the previous contract. Never interpret cancellation as reversal of a transfer. Once submitted, the payment follows the existing review workflow. wallet.decide writes approval, settlement claim and ledger credit atomically. An approved-but-uncredited status would violate this invariant.
- The SMS task derives provider retry identity from the issuance timestamp and the per-issuance salted verifier. Two local runs reproduced identical keys for separate codes under a coarse clock. The changed task passed the resend test. No external SMS delivery was attempted.

## Local verification on Windows

- Mobile development example uses the Android host alias 10.0.2.2. EAS test profiles require an external staging origin. The runtime now rejects production hosts in staging and rejects credentials, queries and fragments. The test origin api.staging.example.test was used for offline exports only.
- npm run typecheck, npm run lint and npm test passed with 627 tests in 123 suites. git diff --check passed. No removed onboarding keys were found in src. The inventory includes all 61 stack names and 34 mobile reference folders. These checks do not certify every visual state.
- npm run test:release-config passed five configuration tests and four scanner tests. Node child stdio set to pipe returned EPERM, while inherit and ignore returned zero. Tests now run directly under node:test and capture scanner output with file descriptors. No assertions were skipped.
- Backend manage.py check and makemigrations students subscriptions --check --dry-run passed. Test targets were apps.projects apps.sources apps.students apps.subscriptions.test_wallet apps.notifications apps.users apps.summaries apps.study_plans apps.ai_integration apps.support apps.quizzes apps.audio apps.knowledge. Local test runner used isolated generated media paths, file-backed SQLite with transaction_mode IMMEDIATE and timeout 20, and local cache, broker and email. 453 ran, 452 passed and one skipped. Earlier shared-memory SQLite writer locks affected seven wallet and two OTP tests. Serialized SQLite writes do not verify PostgreSQL row locks. Docker Desktop Linux engine pipe was unavailable, with no local PostgreSQL executable.
- npm run export:android -- --max-workers 1 failed with spawn EPERM at Hermes. Adding --no-bytecode --source-maps exported JavaScript. Direct hermesc -emit-binary compiled it. The original 58 warnings were mapped to sources. The FirstLectureScreen hard-coded Intl formatter was replaced by locale-aware number formatting. The 57 remaining warnings map to dependencies, including 56 global references and one Expo direct eval warning. No warning flags were disabled.
- Prior isolated Gradle 8.14.3 --offline --no-daemon :app:assembleDebug -PreactNativeArchitectures=x86_64 stopped in native compiler probes. Expo prebuild initially failed with TypeError extract needs input or file. The mobile tar override now matches the CLI range at 7.5.24. Offline installation changed only tar and its four missing dependencies. Clean expo prebuild --platform android --no-install --template node_modules/expo/template.tgz passed in an isolated copy with an expo-system-ui warning. This generates native sources only. The current isolated build.ninja with only cmd.exe /d /c echo ok timed out after ten seconds under both SDK CMake 3.22.1 and 3.31.6. No new APK was produced. emulator.exe -avd baraq_test -port 5584 -no-window -no-snapshot exited 0xC0000135 before boot. adb devices listed no devices.
- The 160 generated tmp directories under node_modules/.qa-temp-20261226 all matched the prior test timestamp, naming and project boundaries. Empty-directory removal failed with Windows error 5. Their contents could not be enumerated. Metro reported EPERM for these directories.
- Outstanding acceptance requires a Windows or CI host with working child pipes, native SDK runtime and Expo-compatible dependencies, an Android device, isolated PostgreSQL and authorized staging with test inbox, AI worker and wallet reviewer. Verify RTL/LTR, large text, screen reader, keyboard, touch and safe areas on compact and regular screens. Check duplicate submissions and crediting against the ledger. Live OTP, AI completion and transfers were not tested.

## Hermes warnings by source package

|Package|Warnings|
|---|---|
|expo|AbortController, Promise, queueMicrotask, structuredClone, self, ErrorUtils, FormData, Blob, TextDecoder, TransformStream, TextEncoder, URL, location, Direct eval in fetchThenEvalJs.ts line 26|
|buffer|SharedArrayBuffer|
|react-native|DebuggerInternal, performance, DOMRect, setTimeout, nativeFabricUIManager, clearTimeout, RN$enableMicrotasksInReact, __REACT_DEVTOOLS_GLOBAL_HOOK__, AbortSignal, clearImmediate, requestAnimationFrame, VirtualViewRenderState, VirtualViewMode|
|react|reportError|
|promise|setImmediate|
|whatwg-fetch|FileReader, URLSearchParams, XMLHttpRequest|
|scheduler|MessageChannel, nativeRuntimeScheduler|
|expo-asset|Image|
|react-native-worklets|cancelAnimationFrame|
|react-native-reanimated|navigator, ReanimatedError, getComputedStyle, document, HTMLElement, MutationObserver, jest|
|@tanstack/query-core|setInterval, clearInterval|
|@react-navigation/native|REACT_NAVIGATION_DEVTOOLS|
|@react-navigation/elements|requestIdleCallback, cancelIdleCallback|
|@react-native-community/netinfo|fetch|
|axios|btoa, WorkerGlobalScope, ReadableStream|
|react-hook-form|FileList, crypto|
|zod|atob, File|
