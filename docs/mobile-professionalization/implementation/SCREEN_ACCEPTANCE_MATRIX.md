# Screen acceptance matrix

Generated from the routes registered in `src/navigation/AppNavigator.tsx` at commit `4c82917`, updated for `3dc68f8` (adds `AITaskForm`) plus the five tab roots. **Status words:** *device-exercised* = the main action was performed on the emulator; *device-viewed* = the screen was seen but not every state or action; *not run on device* = nothing was observed. A row is not accepted until its loading, empty, error, offline and permission states are checked, so no row here is marked accepted. Auth screens (login, register, verification, password reset) live in `AuthNavigator`; login was exercised on device, the rest were not.

## Tab roots

| Tab | Screen | Device status | Unit test |
|---|---|---|---|
| Home (tab) | `HomeScreen` | Rebuilt at `519b134`; device-exercised in run 8. States seen: new student, returning student with two tasks, task completed from Home, light and dark. Not seen: loading, the error/retry state, offline, the "continue" card (no in-progress quiz or active job existed), a real Rasheed advice card. Evidence 33-37 | `homeState.test.ts` (first-use only when counts are known zero; greeting) |
| Plans (tab) | `StudyPlansScreen` | Rebuilt at `149e3cd`, device-viewed in run 12: today row, week and new-plan buttons, search, one line of filters, two plan cards. Evidence 60-62. Not run: empty, error and search-without-results states, pull-to-refresh, filters | `StudyPlansScreen.test.tsx` (2 tests) |
| Quizzes (tab) | `QuizListScreen` | Tab label verified ("اختباراتي"); the screen itself was not opened | none on the screen itself |
| Library (tab) | `SourcesScreen` | Device-viewed in runs 3-7: empty, folder with sources, upload entry. Evidence 23. F-55 on the upload link | none on the screen itself |
| Account (tab) | `SettingsScreen` | Rebuilt at `5cf3eb2`, device-viewed in run 13: identity card, four groups, one-line theme. Evidence 67, 68. Not viewed: the lower groups and the version line | none on the screen itself |

## Stack routes (47 registered, 6 behind feature flags)

| Route | Screen | Device status | Unit test |
|---|---|---|---|
| `MainTabs` | `MainTabNavigator` | Device-exercised (5 tabs, Back behaviour). Evidence 22-25, 30-31 | none on the screen itself |
| `OnboardingPreview` | `OnboardingPreviewScreen` | Not run on device | none on the screen itself |
| `Rasheed` | `RasheedScreen` | Not run on device | none on the screen itself |
| `Kholasa` | `KholasaScreen` | Gated off in student V1.0.1; not reachable | none on the screen itself |
| `Summaries` | `SummariesScreen` | Gated off in student V1.0.1; not reachable | none on the screen itself |
| `SummaryDetails` | `SummaryDetailsScreen` | Gated off in student V1.0.1; not reachable | none on the screen itself |
| `Sada` | `SadaScreen` | Gated off in student V1.0.1; not reachable | none on the screen itself |
| `Transcriptions` | `TranscriptionsScreen` | Gated off in student V1.0.1; not reachable | none on the screen itself |
| `TranscriptionDetails` | `TranscriptionDetailsScreen` | Gated off in student V1.0.1; not reachable | none on the screen itself |
| `SourceUpload` | `SourceUploadScreen` | Device-exercised (real multipart upload, run 3). Evidence 14-16 | none on the screen itself |
| `SourceDetails` | `SourceDetailsScreen` | Device-viewed (runs 4-6). Evidence 20, 29. F-55 wrapping on two buttons | none on the screen itself |
| `SourceUse` | `SourceUseScreen` | Opens `AITaskForm` for Fahes, Khota and Rasheed (code and unit); the folder equivalent was run on device (evidence 43, 44) | none on the screen itself |
| `AIJobProgress` | `AIJobProgressScreen` | Device-viewed after a queued job (run 9). Evidence 41. A finished job was not exercised (no AI service) | none on the screen itself |
| `AITaskForm` | `AITaskFormScreen` | Device-exercised (run 9): Fahes with and without a file, Khota with a subject, folder-first; one job stored per submit. Evidence 38-44. Result screen after a finished job not run; button label cut by F-55 (39) | 6 tests in `AITaskFormScreen.test.tsx`, 17 in `taskPayload.test.ts` |
| `Recommendations` | `RecommendationsScreen` | Not run on device | none on the screen itself |
| `RecommendationDetails` | `RecommendationDetailsScreen` | Not run on device | none on the screen itself |
| `Subscription` | `SubscriptionScreen` | Device-viewed (run 13): Arabic units, "2 من 20", one scroll. Evidence 69. Not run: error and loading states, refresh after a job | none on the screen itself |
| `Notifications` | `NotificationsScreen` | Seen once on device (empty state) during an experiment, no stored screenshot | none on the screen itself |
| `SupportTickets` | `SupportTicketsScreen` | Not run on device | none on the screen itself |
| `SupportTicketCreate` | `SupportTicketCreateScreen` | Not run on device | none on the screen itself |
| `SupportTicketDetails` | `SupportTicketDetailsScreen` | Not run on device | none on the screen itself |
| `ChangePassword` | `ChangePasswordScreen` | Not run on device | none on the screen itself |
| `CollectionCreate` | `CollectionCreateScreen` | Device-exercised (folder created, run 3) | none on the screen itself |
| `CollectionDetails` | `CollectionDetailsScreen` | Device-viewed once in run 7, no stored screenshot | none on the screen itself |
| `CollectionEdit` | `CollectionEditScreen` | Not run on device | none on the screen itself |
| `CollectionUse` | `CollectionUseScreen` | Device-exercised (run 9). Evidence 43. Buttons lead to `AITaskForm` with the folder locked | none on the screen itself |
| `Projects` | `ProjectsScreen` | Not run on device | none on the screen itself |
| `ProjectCreate` | `ProjectCreateScreen` | Not run on device | none on the screen itself |
| `ProjectDetails` | `ProjectDetailsScreen` | Not run on device | none on the screen itself |
| `ProjectEdit` | `ProjectEditScreen` | Not run on device | none on the screen itself |
| `ProfileSetup` | `ProfileSetupScreen` | Not run on device | none on the screen itself |
| `SubjectsSelection` | `SubjectsSelectionScreen` | Device-exercised: save returns to the Home tab, one Back leaves the app. Evidence 31 | none on the screen itself |
| `TodayTasks` | `TodayTasksScreen` | Reached from the Plans tab row "اليوم" (not opened on device in run 12) | none on the screen itself |
| `WeekPlan` | `WeekPlanScreen` | Device-viewed (run 12): readable dates, Arabic weekdays. Evidence 63. Not run: an empty week, week navigation buttons, "1 مهام" fix on device | none on the screen itself |
| `StudyPlanCreate` | `StudyPlanCreateScreen` | Device-exercised (runs 9, 12): manual plan created (201); readable dates and duration buttons. Evidence 48, 66. Not run: submitting after the date changes, Arabic digits on the device | none on the screen itself |
| `StudyPlanDetails` | `StudyPlanDetailsScreen` | Device-viewed (run 12): no dead edit button, skip shows "متخطاة" and "إعادة فتح". Evidence 64, 65. Not run: delete, unknown status values | none on the screen itself |
| `StudyTaskDetails` | `StudyTaskDetailsScreen` | Not run on device | none on the screen itself |
| `QuizCreate` | `QuizCreateScreen` | Device-exercised (run 9): 400 before the project fix, 201 after. Evidence 45-47, 49 (compact hero). F-55 on two labels | none on the screen itself |
| `QuizDetails` | `QuizDetailsScreen` | Device-viewed (runs 9, 10). Evidence 47, 50. Fits one screen; Arabic status. F-62 (start offered with 0 questions), F-55 on the start button | none on the screen itself |
| `QuizSolve` | `QuizSolveScreen` | Device-run (run 11): opens after start, saves a choice, confirms before leaving gaps, submits. Evidence 54, 55. Not run: answer restore after leaving, timer, resume, abandon | none on the screen itself |
| `QuizResult` | `QuizResultScreen` | Device-run (run 11): score first, mistakes first, retake. Evidence 56-58. English recommendations (F-67) and no short-answer key (F-68) are backend | none on the screen itself |
| `Profile` | `ProfileScreen` | Not run on device | none on the screen itself |
| `EditProfile` | `EditProfileScreen` | Not run on device | none on the screen itself |
| `JoinOrganization` | `JoinOrganizationScreen` | Not run on device | screen test |
| `About` | `AboutScreen` | Not run on device | none on the screen itself |
| `PrivacyPolicy` | `PrivacyPolicyScreen` | Not run on device | none on the screen itself |
| `Terms` | `TermsScreen` | Not run on device | none on the screen itself |

## Removed in this batch

`Home`, `StudyPlans`, `QuizList`, `Sources`, `Settings` (duplicate stack copies of tabs), `CharactersHub`, `Khota`, `Fahes` (landing screens). `AccountDeletion` is typed but not registered and was left unchanged.
