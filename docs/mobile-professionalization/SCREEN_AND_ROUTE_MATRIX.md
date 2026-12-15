# Screen and route matrix

Part of the [mobile professionalization plan](README.md). The full inventory of registered routes at `9456694`, with each screen's states and the decision for it. Findings (`F-xx`) are defined in the [audit](00_CURRENT_STATE_AUDIT.md#8-findings). Tasks (`MOB-Pxx-yyy`) live in the phase files.

**How to read the columns**

- **States:** L loading · E error · Em empty · Off offline · S success · D disabled · V validation. A state listed means the screen has code for it. It does not mean the state was verified on a device.
- **Bar:** whether AppShell's floating character bar is shown.
- **Decision:** Retain · Refactor · Merge · Remove · Defer.

## Root and bootstrap

| Route | File | Purpose / primary action | Entry → exit | States | Bar | Concerns | Decision | Tasks |
|---|---|---|---|---|---|---|---|---|
| Splash | `features/splash/screens/SplashScreen.tsx` | Visual while bootstrapping | root `status=loading` → any | L | no | Shown again on every bootstrap re-run (F-18) | Retain | MOB-P03-005 |
| Splash (error) | `features/splash/screens/BootstrapErrorScreen.tsx` | Retry bootstrap | root `status=error` | E | hidden | Reached by any network error even with valid tokens (F-17), and by F-01 | Refactor | MOB-P03-004 |
| Onboarding | `features/onboarding/screens/OnboardingScreen.tsx` | 3 intro slides → Skip/Start | before auth if not seen | – | no | Pager chips unlabelled; literal `row` (:62); page index from `contentOffset.x` under RTL (hypothesis) | Refactor | MOB-P02-012, MOB-P02-002 |

## Auth stack

| Route | File | Purpose | Entry → exit | States | Concerns | Decision | Tasks |
|---|---|---|---|---|---|---|---|
| Login | `features/auth/screens/LoginScreen.tsx` | Sign in | initial → VerifyEmail (unverified), ForgotPassword, Register, App | V, E, L | Button not `disabled` while pending (ref guard only) | Retain | MOB-P03-012 |
| Register | `RegisterScreen.tsx` | Create account | Login → VerifyEmail | V, E | Response type mismatch (F-47); Latin placeholder `+9639XXXXXXXX` | Retain | MOB-P03-003 |
| VerifyEmail | `VerifyEmailScreen.tsx` | OTP + resend cooldown | Register, Login | V, E, D | Unlabelled Pressable (:76); no keyboard header helper | Retain | MOB-P02-012 |
| ForgotPassword | `ForgotPasswordScreen.tsx` | Request reset | Login | V, E, S, D | Nested scroll inside AuthFormShell | Retain | MOB-P02-005 |
| ResetPassword | `ResetPasswordScreen.tsx` | Set new password | deep link `baraq://reset-password?uid&token` only | V, E, S | Link unresolvable while signed in or before onboarding (F-50) | Retain | MOB-P03-011 |

## Main tabs

| Tab (label) | Screen | Purpose | States | Bar | Concerns | Decision | Tasks |
|---|---|---|---|---|---|---|---|
| Home (الرئيسية) | `features/home/screens/HomeScreen.tsx` | Dashboard: today, plans, quizzes, profile CTA | L/E/Em per section | **yes** | Bar + tab bar (F-06); stat cards show 0 on error; English "Baraq Home"; reads `.results` (F-01); no pull-to-refresh | Refactor (new hierarchy) | MOB-P01-006, MOB-P03-002 |
| Plans (خطتي) | `features/studyPlans/screens/StudyPlansScreen.tsx` | List plans | L, E, Em | **yes** | No link to Today/Week; no pagination; undebounced search | Refactor (becomes Khota hub) | MOB-P01-003, MOB-P06-006 |
| Quizzes (فاحص) | `features/quizzes/screens/QuizListScreen.tsx` | List quizzes | L, E, Em | **yes** | Duplicates Fahes character screen (F-06); count from page length | Merge with Fahes | MOB-P01-003, MOB-P06-008 |
| Library (مكتبتي) | `features/sources/screens/SourcesScreen.tsx` | Collections + sources, search, filters | L, E, Em, refresh | **yes** | Collections page 1 only; one error hides both sections; Latin "PDF" chips | Refactor | MOB-P04-006 |
| Account (حسابي) | `features/settings/screens/SettingsScreen.tsx` | Account hub | – | **yes** | No account deletion entry | Refactor | MOB-P07-006 |

## App stack: characters and AI

| Route | File | Purpose | Entry | States | Bar | Concerns | Decision | Tasks |
|---|---|---|---|---|---|---|---|---|
| CharactersHub | `features/characters/screens/CharactersHubScreen.tsx` | List characters | header menu only | – | yes | Static list but copy says the server decides (F-43) | Remove (Home covers it) | MOB-P01-004 |
| Khota | `KhotaScreen.tsx` | Plans hub | character bar, menu | L/E/Em | yes | Hard-coded "متاح"; 220 dp hero (F-46) | Merge into Plans tab | MOB-P01-003 |
| Fahes | `FahesScreen.tsx` | Quiz hub | character bar, menu | L/E/Em | yes | Same | Merge into Quizzes tab | MOB-P01-003 |
| Rasheed | `RasheedScreen.tsx` | Guidance entry | bar, menu, Home | L/E | yes | Static tips; "العودة إلى الرئيسية" pushes duplicate Home | Refactor (Home card + recommendations) | MOB-P05-008, MOB-P01-005 |
| Kholasa, Sada | `KholasaScreen.tsx`, `SadaScreen.tsx` | Summary / transcription hubs | **unregistered** (flags false) | – | – | Out of V1 scope | Defer | MOB-P05-010 |
| AIJobProgress | `features/aiJobs/screens/AIJobProgressScreen.tsx` | Status, cancel, refresh, result link, feedback | SourceUse, CollectionUse | L, E, Off, S, failed | yes | Raw JSON result (F-08); blank labels for 2 statuses (F-09); fake retry (F-13); nested ScrollView | Refactor | MOB-P05-002…006 |

## App stack: library and projects

| Route | File | Purpose | Entry (params) | States | Concerns | Decision | Tasks |
|---|---|---|---|---|---|---|---|
| Sources | `features/sources/screens/SourcesScreen.tsx` | = Library tab as a stack copy | many `navigate("Sources")` | as tab | Duplicate route (F-07) | Remove stack copy | MOB-P01-005 |
| SourceUpload | `SourceUploadScreen.tsx` | Pick file + metadata | Library, Home, CollectionDetails (`collectionId?`), ProjectDetails (no project) | V, pending, E | F-03, 20 s timeout, no cancel (F-48); "25MB" Latin; create-collection detour loses the form | Refactor | MOB-P04-001, -002, -004 |
| SourceDetails | `SourceDetailsScreen.tsx` | Metadata, preview, process, use, open, delete | `sourceId` | L, E, S | Raw `processing_error`, MIME; no status refresh; "سيتوفر قريبًا" (F-27) | Refactor | MOB-P04-003, -005 |
| SourceUse | `SourceUseScreen.tsx` | Start AI job on one source | `sourceId` | L, E, capability L/E | Generic error (F-10); "معرّف المصدر غير صالح" | Merge into task form | MOB-P05-003, MOB-P01-007 |
| CollectionCreate | `CollectionCreateScreen.tsx` | New collection | Library, SourceUpload | V, E | Swatch labels identical (F-23) | Retain | MOB-P02-012 |
| CollectionDetails | `CollectionDetailsScreen.tsx` | Collection + sources | `collectionId` | L, E, Em | Developer text in delete alert (F-08); fallback to stale embedded sources | Refactor | MOB-P04-007, MOB-P02-013 |
| CollectionEdit | `CollectionEditScreen.tsx` | Edit collection | CollectionDetails | L, E, V | `replace` duplicates Details (F-37) | Refactor | MOB-P04-007 |
| CollectionUse | `CollectionUseScreen.tsx` | AI job on a whole collection | `collectionId` | as SourceUse | No subset selection | Merge into task form | MOB-P01-007 |
| Projects | `features/projects/screens/ProjectsScreen.tsx` | List workspaces | **Settings only** | L, E, Em | Invalid colour token string (:139); undebounced search; no pagination | Refactor per D-03 | MOB-P04-004 |
| ProjectCreate / Details / Edit | `features/projects/screens/*` | Manage workspace | Projects (`projectId` = public_id) | L, E | Upload doesn't pass project (F-25); unhandled `void mutateAsync`; post-delete 404 refetch | Refactor per D-03 | MOB-P04-004, -007 |

## App stack: learning

| Route | File | Purpose | Entry (params) | States | Concerns | Decision | Tasks |
|---|---|---|---|---|---|---|---|
| TodayTasks | `features/studyPlans/screens/TodayTasksScreen.tsx` | Today's tasks + actions | Home, Khota | L, E, Em, S | No refresh; key without date; skip/postponed wording | Refactor (into Plans tab "اليوم") | MOB-P06-006, -007 |
| WeekPlan | `WeekPlanScreen.tsx` | Week overview | Home, Khota | L, E, Em | 3 tasks/day cap; stuck empty state; ISO dates (F-28) | Refactor | MOB-P06-006 |
| StudyPlans | stack copy of Plans tab | – | `navigate("StudyPlans")` | – | Duplicate (F-07) | Remove stack copy | MOB-P01-005 |
| StudyPlanCreate | `StudyPlanCreateScreen.tsx` | Manual or "ai" plan via direct POST | Home, Khota, Today, Week | V, E | Typed `YYYY-MM-DD` dates; subject picker a11y | Refactor | MOB-P06-009 |
| StudyPlanDetails | `StudyPlanDetailsScreen.tsx` | Plan + tasks + delete | `planId` | L, E, Em, S | "الباك" wording; dead edit button; null `subject` (hypothesis) | Refactor | MOB-P06-010 |
| StudyTaskDetails | `StudyTaskDetailsScreen.tsx` | Task + actions | `taskId, planId?` | L, E, S | No link to plan/source; unknown status crash (hypothesis) | Refactor | MOB-P06-010 |
| QuizList | stack copy of Quizzes tab | – | – | – | Duplicate | Remove stack copy | MOB-P01-005 |
| QuizCreate | `features/quizzes/screens/QuizCreateScreen.tsx` | Direct quiz POST | Fahes, Home, List, Result | V, E | Manual default with no authoring (F-15) | Refactor per D-05 | MOB-P06-005 |
| QuizDetails | `QuizDetailsScreen.tsx` | Info + start attempt | `quizId` | L, E | Raw status badge; never resumes (F-14) | Refactor | MOB-P06-001 |
| QuizSolve | `QuizSolveScreen.tsx` | Answer, timer, submit | `attemptId, quizId?` (replace) | L, E, submitted, no-questions | Answer loss, double submit, timer race (F-14) | Refactor | MOB-P06-002, -003 |
| QuizResult | `QuizResultScreen.tsx` | Score + review | QuizSolve | L, E | No retake; review not filtered to mistakes | Refactor | MOB-P06-004 |
| Recommendations | `features/recommendations/screens/RecommendationsScreen.tsx` | Rasheed outputs | Rasheed | L, E, Em, refresh | No `onEndReached` | Retain | MOB-P06-008 |
| RecommendationDetails | `RecommendationDetailsScreen.tsx` | One recommendation | List, job router | L, E | mark-read effect may repeat (hypothesis) | Retain + fix | MOB-P06-011 |
| Summaries, SummaryDetails, Transcriptions, TranscriptionDetails | `features/summaries`, `features/transcriptions` | Kholasa / Sada outputs | **unregistered** | full | Raw language code; `.map` segments | Defer | MOB-P05-010 |

## App stack: account and support

| Route | File | Purpose | Entry | States | Concerns | Decision | Tasks |
|---|---|---|---|---|---|---|---|
| Settings | stack copy of Account tab | – | Profile, Rasheed | – | Duplicate | Remove stack copy | MOB-P01-005 |
| Profile | `features/profile/screens/ProfileScreen.tsx` | View profile and counts | menu, Settings, Rasheed | L, E | Raw `user.role`; counts 0 on error | Refactor | MOB-P07-001 |
| EditProfile | `EditProfileScreen.tsx` | Edit user + profile | Profile | L, E, V, D | Half-apply (F-38) | Refactor | MOB-P07-001 |
| ProfileSetup | `ProfileSetupScreen.tsx` | First-time study profile | bootstrap, Home, Rasheed, Profile | L, E, Em, V | Dead-end empty state; no prefill; Latin placeholder; remount on success (F-18, F-30) | Refactor | MOB-P03-008, MOB-P07-002 |
| SubjectsSelection | `features/subjects/screens/SubjectsSelectionScreen.tsx` | Pick subjects | bootstrap, menu, Settings | L, E, Em, D | Empty catalog shown as error; double attach (hypothesis); "بدء الاستخدام" pushes Home | Refactor | MOB-P07-002 |
| ChangePassword | `features/auth/screens/ChangePasswordScreen.tsx` | Change password | Settings | V, E, D | Error twice; no success message; silent sign-out later (F-39) | Refactor | MOB-P03-009 |
| JoinOrganization | `features/organizations/screens/JoinOrganizationScreen.tsx` | Invite code preview/confirm | Settings | L, E, Em, D | Raw English status fallback; index keys | Retain + fix | MOB-P07-008 |
| Notifications | `features/notifications/screens/NotificationsScreen.tsx` | List, open, mark read | header bell, Settings | L, E, Em, refresh | First 30 only; open blocked by mark-read failure; bar overlays list (F-24, F-31) | Refactor | MOB-P07-005 |
| Subscription | `features/subscriptions/screens/SubscriptionScreen.tsx` | Plan and usage | Settings | L, E, refresh | "MB" Latin; limit unitless; stale after AI jobs (F-11) | Refactor | MOB-P07-003 |
| SupportTickets / Create / Details | `features/support/screens/*` | Help desk | Settings | L, E, Em, V | Raw category; duplicate errors; no close confirm; bar covers send button (F-24, F-42) | Refactor | MOB-P07-009 |
| About | `features/settings/screens/AboutScreen.tsx` | App info | menu, Settings | – | "MVP Beta" | Refactor | MOB-P07-007 |
| PrivacyPolicy, Terms | `PrivacyPolicyScreen.tsx`, `TermsScreen.tsx` | Legal text | Settings | – | Placeholder dates (F-20) | Refactor (owner content) | MOB-P07-007 |
| AccountDeletion | `features/accountDeletion/screens/AccountDeletionScreen.tsx` | Delete account | **unregistered** | D | Always unavailable (F-19) | Refactor + register | MOB-P07-006 |
| OnboardingPreview | `features/onboarding/screens/OnboardingPreviewScreen.tsx` | Replay intro | Settings | – | – | Retain | – |
| Home (stack copy) | – | – | `navigate("Home")` | – | Duplicate (F-07) | Remove stack copy | MOB-P01-005 |

## Navigation surfaces

| Surface | File | Destinations | Decision |
|---|---|---|---|
| Tab bar | `src/navigation/MainTabNavigator.tsx` | Home, Plans, Quizzes, Library, Account | Retain, relabelled ([01](01_PRODUCT_NAVIGATION_AND_SCOPE.md)) |
| Character bar | `src/components/characters/CharacterBottomBar.tsx` via `AppShell` | Khota, Fahes, Rasheed | **Remove** from all screens ([01](01_PRODUCT_NAVIGATION_AND_SCOPE.md#decision-n-1-one-bottom-navigation-surface)) |
| Header actions | `src/components/layout/HeaderActions.tsx` | Notifications bell, menu | Retain bell; slim the menu |
| Header menu | `src/components/layout/AppHeaderMenu.tsx` | 15 destinations + logout + "MVP Beta" | Reduce to secondary items ([01](01_PRODUCT_NAVIGATION_AND_SCOPE.md)) |
| Deep links | `src/navigation/deepLinks.ts` | `baraq://reset-password` only | Retain; add job/result links only after Phase 05 (MOB-P05-009) |
