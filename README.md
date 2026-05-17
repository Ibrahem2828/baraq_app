# Baraq / برّاق

React Native + Expo + TypeScript app for an Arabic-first learning experience focused on study planning, daily execution, and quizzes.

## Status

Completed:

- Phase 1: Project Foundation
- Phase 2: Design System + Brand System
- Phase 3: Splash + Onboarding + Auth UI
- Phase 4: Auth API Integration + Session Flow
- Phase 5: Student Profile Setup + Subjects Selection
- Phase 6: Home Dashboard + Study Plans Foundation
- Phase 7-9: MVP Completion

## Phase 7-9: MVP Completion

What is now built:

- Today tasks flow with complete, skip, and reopen actions.
- Week plan screen with current, previous, and next week navigation.
- Study task details screen and task actions inside study plan details.
- Quiz list, create, details, solve, submit, and result screens.
- Profile screen, edit profile screen, settings screen, and about/legal placeholders.
- Home dashboard links to today tasks, week plan, quizzes, profile, and settings.

Current MVP scope:

- Auth with token storage and session restore
- Student profile setup and editing
- Subjects selection
- Study plans list, create, detail, and task execution
- Quiz creation, solving, submission, and result review
- Release preparation files for preview and production builds

Known limitations:

- No real notifications, audio, summaries, or analytics
- No deep question bank management UI
- Quiz attempt list is available at API level but not surfaced as a dedicated screen
- Some AI generation flows may still be mock depending on backend configuration

## Release Preparation

Prepared files:

- `app.json`
- `eas.json`
- `RELEASE_CHECKLIST.md`
- `TEST_PLAN.md`

Configured release basics:

- App name: `Baraq`
- Slug: `baraq-app`
- Scheme: `baraq`
- Android package: `com.baraq.app`
- iOS bundle identifier: `com.baraq.app`
- Android preview build target: APK
- Android production build target: AAB

## Install

```bash
npm install
```

## Run

```bash
npx expo start
```

```bash
npx expo run:android
```

## Validation

## Student Sources Frontend

Student Sources is now presented as **مكتبتي الدراسية**. It is wired to the protected backend endpoints under `/api/student-sources/` and `/api/student-source-collections/` through `apiClient` and `apiRoutes`.

- Students can upload PDF, TXT, images, Word, PowerPoint, and audio files up to 25MB.
- Students can create study folders/projects, open a folder, and upload a source inside it.
- Upload uses `multipart/form-data` with `title`, optional `description`, optional `subject`, optional `collection`, and `file`; the frontend does not send `user`.
- Sources can still be listed, opened, processed, deleted, and used with characters.
- Collections can be listed, created, opened, edited, deleted, and used with characters.
- Khota can create a study plan from a source when the backend returns a plan/result id.
- Fahes can create a quiz from a source when the backend returns a quiz/result id.
- Rasheed displays study advice returned by the backend.
- Khota, Fahes, and Rasheed can also use a full study folder when the backend supports the collection endpoints.
- Kholasa and Sada are shown as coming soon only and are not presented as working AI features.
- The feature requires a valid JWT; auth and refresh-token handling remain centralized in `apiClient`.

Type check:

```bash
npm run typecheck
```

Android export check:

```bash
npx expo export --platform android --output-dir .expo-export-check
```

Equivalent script:

```bash
npm run export:android
```

Preview build with EAS:

```bash
eas build --platform android --profile preview --clear-cache
```

## EAS Build Fix Notes

Use npm for EAS dependency installation. Keep `package.json` and `package-lock.json` synchronized; EAS runs an npm clean install and will fail when the lockfile is stale.

Local verification before starting a preview APK build:

```bash
npm ci
npm run typecheck
npx expo-doctor
```

Build command:

```bash
eas build --platform android --profile preview --clear-cache
```

Do not run `npm audit fix --force` before a preview APK release. It can change dependency majors and break Expo SDK compatibility.

## Environment

The backend base URL is configured in `.env`:

```env
EXPO_PUBLIC_API_BASE_URL=http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io
EXPO_PUBLIC_APP_NAME=Baraq
EXPO_PUBLIC_APP_VERSION=1.0.0
```

Current base URL:

- `http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io`

Do not include API paths such as `/api/users/me/` in the base URL. Endpoint paths live in `src/config/apiRoutes.ts`.

## API Connection Debugging

The app reads the backend URL from `src/config/env.ts` and `.env`:

```env
EXPO_PUBLIC_API_BASE_URL=http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io
```

Because the current backend uses HTTP, Android preview builds require:

```json
"usesCleartextTraffic": true
```

This is configured in `app.json` under `expo.android`. Any change to `app.json` requires a new APK build; restarting an already installed APK is not enough.

To test from a phone browser, open:

- `http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io/api/health/`
- `http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io/api/education-stages/`

The app also includes an internal `API Debug` screen from Login and Settings. Use it to confirm the APK is not using localhost and to run health/login checks without saving passwords or tokens.

Build a fresh preview APK after network config changes:

```bash
eas build --platform android --profile preview --clear-cache
```

More details are in `DEBUG_API.md`.

## Main Endpoints Used

Auth and profile:

- `/api/auth/register/`
- `/api/auth/login/`
- `/api/auth/refresh/`
- `/api/users/me/`
- `/api/students/profile/`
- `/api/students/setup-profile/`
- `/api/education-stages/`

Subjects:

- `/api/subjects/`
- `/api/users/subjects/`
- `/api/users/subjects/{id}/`

Study plans and tasks:

- `/api/study-plans/`
- `/api/study-plans/{id}/`
- `/api/study-plans/{id}/tasks/`
- `/api/study-plans/today/`
- `/api/study-plans/week/`
- `/api/study-tasks/{id}/`
- `/api/study-tasks/{id}/complete/`
- `/api/study-tasks/{id}/skip/`
- `/api/study-tasks/{id}/reopen/`

Quizzes:

- `/api/quizzes/`
- `/api/quizzes/{id}/`
- `/api/quizzes/{id}/start/`
- `/api/quizzes/{id}/archive/`
- `/api/quiz-attempts/`
- `/api/quiz-attempts/{id}/`
- `/api/quiz-attempts/{id}/answer/`
- `/api/quiz-attempts/{id}/submit/`
- `/api/quiz-attempts/{id}/result/`
- `/api/quiz-attempts/{id}/abandon/`

## Navigation Flow

The root flow is:

1. `SplashScreen`
2. `OnboardingScreen`
3. `AuthNavigator`
4. `ProfileSetupScreen`
5. `SubjectsSelectionScreen`
6. `AppNavigator`

`AppNavigator` now includes:

- `Home`
- `TodayTasks`
- `WeekPlan`
- `StudyPlans`
- `StudyPlanCreate`
- `StudyPlanDetails`
- `StudyTaskDetails`
- `QuizList`
- `QuizCreate`
- `QuizDetails`
- `QuizSolve`
- `QuizResult`
- `Profile`
- `EditProfile`
- `Settings`
- `About`
- `PrivacyPolicy`
- `Terms`
- `DesignSystemPreview`

## API Contract

`frontend_api_contract.json` is the source contract and must not be edited.

## Before Real Beta

Remaining work before a wider beta:

- Real legal content instead of placeholders
- Device-level QA on multiple Android devices
- Backend validation against seeded and empty datasets
- Production environment setup and EAS credentials
- Final copy pass for Arabic UX text
