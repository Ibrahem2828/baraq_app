# QA and visual evidence

Run of 2026-12-16 on commit `03b2626` (branch `impl/mobile-ui-20261216`) plus nothing else. This is an **emulator** run against a **local** backend. It is not a physical-device run, not a staging run and not a signed-release run.

## Environment

| Item | Value |
|---|---|
| App build | Local Gradle `assembleRelease`, x86_64 only, debug-signed, `EXPO_PUBLIC_APP_ENV=development`, `EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000`. Built in a throwaway worktree outside the repository, with cleartext HTTP enabled **only there**. The repository's `app.json` still says `usesCleartextTraffic: false`. Not distributable |
| Native project | Reused from the 2026-12-06 QA (`wt/release-expo-android-qa-20261206/android`, dependencies identical to this branch). `expo prebuild` failed on Node 24 (`extract needs input or file`); Node 22 is needed to generate a fresh native project |
| Emulator | `baraq_test`, Android 15 / API 35, x86_64, 1080 x 2400, default font scale and theme, headless. Wi-Fi and mobile data were disabled in the AVD by the earlier QA and had to be enabled for this run |
| Backend | `Baraaq_back/backend` at `ce57fb5` (Phase 0 fixes on top of live `0a86642`), local Postgres, in-memory Redis, no Celery, no AI service |
| Data | Disposable accounts created locally. No production data, no AI calls, no paid usage |
| Interaction | `adb` input plus the UI hierarchy dump. No Maestro |

## What was verified, and how

| Claim | Result | Evidence |
|---|---|---|
| Backend list shape (F-01) | **Observed**: `GET users/subjects/` returns `{"success":true,"data":[...],"meta":{"count":1,"next":null,"previous":null}}` | curl against the local backend |
| Fresh sign-in reaches Home (F-01 fix) | **Verified on emulator**: `POST auth/login/` 200, then `students/profile/`, `users/subjects/?page_size=1`; Home renders | `02-home-after-login.png`, backend log |
| Returning launch | **Verified on emulator**: force-stop and relaunch goes straight to Home with the stored session, no login | backend log shows the data requests with no `auth/login` |
| Old build fails at F-01 | **Not verified on a device.** The old code was not built. Only the unit contract test shows the failure (9/9 before, 0/9 after) | `src/services/api/__tests__/listContract.test.ts` |
| Upload sends real multipart (F-03) | **Verified on emulator and backend**: `POST student-sources/` 201; the stored file is 592 bytes with SHA-256 identical to the picked file (`c319ec1e…3808`) | backend log; stored file; `07-upload-success-source-details.png` |
| Old upload was JSON | Verified at the axios layer only (unit test); the old build was not run on the device | `uploadTransport.test.ts` |

## Observations from the running app (new findings)

These are runtime observations on this build, with comparable device settings. They are not fixed yet.

| ID | Observation | Evidence | Plan task |
|---|---|---|---|
| F-02 | Arabic title, labels, hero text and logo sit at the left edge on login; header buttons (bell, menu) are at the left; the back arrow is at the right. Tabs run right to left. Layout is mirrored twice | `01-login-before.png`, `02-home-after-login.png` | MOB-P02-002 |
| F-06 | The character bar (خُطى / فاحص / رشيد) floats over the Home stat cards, above the tab bar, and over the lower part of the upload form | `02-home-after-login.png`, `05-upload-form-character-bar-overlap.png` | MOB-P01-001 |
| F-08 | A developer string "Baraq Home" is shown in a chip on Home. The hero greeting overlaps its artwork and is hard to read; the name is shown as "Ready" in Latin inside the Arabic sentence | `02-home-after-login.png` | MOB-P02-013 |
| F-22 | The password label on login is cut to "كلمة" | `01-login-before.png` | MOB-P02-007 |
| **F-51 (new, runtime)** | **A student cannot upload a source from the app.** The backend requires a project for every upload (rule since 2026-09-12, present in live `0a86642`). The app's upload form sends no project. Uploading without a folder returns 400 "A project is required to upload a source." Uploading into a folder works only because that folder already belongs to a project. Creating a folder needs a project too, and the app has no step that creates or picks one | `06-upload-project-required-error.png`; `apps/sources/serializers.py:377` | D-03, MOB-P04-004 (now blocking) |
| F-52 (new) | The 400 message is shown raw, in English, to the student | `06-upload-project-required-error.png` | MOB-P03-006 |
| F-53 (new) | The form says "حتى 25MB" while the backend accepts 50 MB | `04-upload-form.png`; `docs/audits/2026-12-14-ai-engineering-audit` | MOB-P04-002 |
| F-54 (new) | While the emulator had no network, the login attempt failed with the correct Arabic offline message and the offline banner showed; it recovered after networking was enabled | emulator run | none (works) |

## RTL direction fix (F-02, MOB-P02-002): second emulator run, commit `9651977`

Same emulator, same local backend (`ce57fb5`), same test student. App rebuilt from `9651977` in a throwaway worktree. Only layout direction changed in this commit: `src/config/rtl.ts` helpers now return logical values and no longer reverse rows on top of native RTL; text inputs no longer force a physical right alignment.

| Screen | Before (`03b2626`) | After (`9651977`) | Comparable? |
|---|---|---|---|
| Onboarding, step 1 | not captured | logo, badge, title and step dots start at the right; step dots run 1, 2, 3 from the right (`08-onboarding-after-rtl.png`) | no baseline |
| Login | logo, title, subtitle, labels, "forgot password" and field icons at the **left** edge; email icon on the left of the field (`01-login-before.png`) | all of these at the **right** (start) edge; field icon at the right, show-password eye at the left end (`09-login-after-rtl.png`) | **yes** (the before shot also shows an offline banner; network was off) |
| Home | hero title, logo and stat-card text at the left; first stat card at the left; character bar order khota, fahes, rasheed from the left (`02-home-after-login.png`) | hero title and stat-card labels/values start at the right; first stat card at the right; character bar starts with khota at the right (`10-home-after-rtl.png`) | **yes** |
| Library | empty state, hero text at the left (`03-library-empty.png`) | hero text and "مجلداتي" heading at the right, "إنشاء مجلد" action at the left end, folder card right-aligned (`11-library-after-rtl.png`) | **no**: the after shot has a seeded folder, the before shot was empty |

Observed, not changed by this commit:
- The header menu and bell buttons stay at the left end in both builds, and their order flipped (menu now at the far left). The back arrow appears at the right on stacked screens, as expected for RTL.
- Home hero text still overlaps the artwork, the "Baraq Home" developer chip and the Latin word "Ready" remain (F-08).
- The character bar still floats over content on every tab (F-06).

Automated: `src/config/__tests__/rtl.test.ts` (4 tests, both `isRTL` values). Whole suite after the change: typecheck pass, lint pass (0 warnings), Jest 40 suites / 164 tests pass.

Not verified for this change: every other screen (about 200 `getDirectionalRow()` call sites were not individually inspected), directional icons (back, chevrons, send arrows), swipe gestures, dark and fire themes, enlarged text, Latin and mixed-text alignment inside inputs other than login, and the first launch after a fresh install on a device whose OS language is not Arabic.

## Not verified

Tab roots other than Home and Library, Plans, Quizzes, Account, AI jobs, themes (dark, fire), enlarged text, keyboard-avoidance on the other forms, hardware back behaviour, reduced motion, screen-reader order, rapid repeated taps, expired-token refresh on device, offline reconnect during a request, performance. A physical device and a staging API were not used.

## Evidence files

`evidence/08-onboarding-after-rtl.png`, `09-login-after-rtl.png`, `10-home-after-rtl.png`, `11-library-after-rtl.png` (RTL fix, `9651977`), and `evidence/01-login-before.png`, `02-home-after-login.png`, `03-library-empty.png`, `04-upload-form.png`, `05-upload-form-character-bar-overlap.png`, `06-upload-project-required-error.png`, `07-upload-success-source-details.png`. All show disposable local accounts only.
