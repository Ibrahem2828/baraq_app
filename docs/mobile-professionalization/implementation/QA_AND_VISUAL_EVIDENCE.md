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

## First folder and upload for a student with no project (F-51, MOB-P04-003): third emulator run, commit `eacc1cf`

Same emulator and local backend (`ce57fb5`). A third disposable student was seeded with a completed profile, the Physics subject and **zero projects**, which is the case that used to fail. The app was rebuilt from `eacc1cf`.

| Step | Backend requests observed | Result |
|---|---|---|
| Create the first folder, subject Physics | `GET projects/?status=active&page_size=100&page=1` 200 (empty), `POST projects/` 201, `POST student-source-collections/` 201 | Folder created and opened (`14-fresh-folder-created.png`) |
| Upload a PDF into that folder | `POST student-sources/` 201, no project lookup or create (the folder already carries its project) | Source stored |
| Upload a PDF with no folder, subject Physics | `GET projects/?status=active...` 200 (found the existing project), **no** `POST projects/`, `POST student-sources/` 201 | Source stored (`15-fresh-upload-no-folder-result.png`) |

Database check afterwards: 1 project ("Physics", subject Physics, active), 2 sources, both with a project; one source in the folder and one without. The stored file is 592 bytes with the same SHA-256 prefix as the picked file (`c319ec1e`).

Before the change this student could not upload at all (F-51: HTTP 400 "A project is required to upload a source").

Automated: `src/features/projects/api/__tests__/ensureProject.test.ts` (6 tests: reuse, create, general project, pagination, one create under concurrent calls, failure not cached) and a transport test for the `project` field. Full suite: typecheck pass, lint pass (0 warnings), Jest 41 suites / 171 tests pass.

New observation (F-06, runtime): on the folder-less upload form the "Physics" subject button sits under the floating character bar, and tapping it opened the Fahes screen instead (`16-f06-tap-intercepted-by-character-bar.png`). The form kept its state when navigating back. The character bar also covers the delete button on the source details screen (`15`). I scrolled the form to reach the control, which a student would have to discover on their own.

Not verified for this change: a failed project lookup or create (only unit-tested), a student with more than 100 projects (unit-tested paging only), a folder created before the project rule that has no project (the upload form handles it in code; not run), and the Arabic wording of backend validation errors (F-52).

## Global character bar removed (F-06, MOB-P01-001): fourth emulator run, commit `ffde8b9`

Same emulator and local backend, fresh student logged in again. The 96 dp character bar and its overlay are gone; every enabled character keeps an entry point (Home cards for Khota, Fahes and Rasheed, the Plans and Quizzes tabs, the Library character actions, the characters hub in the header menu).

| Screen | Before (bar present) | After (`ffde8b9`) |
|---|---|---|
| Home | the bar covered the lower pair of stat cards (`02-home-after-login.png`, `10-home-after-rtl.png`) | all four stat cards fully visible, next card shows below (`17-nobar-home.png`) |
| Library | the bar overlapped the folder card and the sources heading (`11-library-after-rtl.png`) | folder card and its "فتح" button complete (`18-nobar-library.png`) |
| Upload form | the Physics subject button sat under the bar; my tap opened Fahes instead (`16-f06-tap-intercepted-by-character-bar.png`) | Physics and "رفع المصدر" fully visible; tapping Physics selects it ("المادة المختارة: Physics") (`19-nobar-upload-form-bottom.png`) |
| Source details | the bar covered the delete button (`15-fresh-upload-no-folder-result.png`) | "حذف المصدر" fully visible (`20-nobar-source-details.png`) |

The upload from the same form then succeeded: `GET projects/` (existing project found), `POST student-sources/` 201.

Automated: `src/components/layout/__tests__/AppShell.test.tsx` (renders content only, no "الانتقال إلى ..." buttons, rejects the removed `showCharacterBar` prop). Full suite: typecheck pass, lint pass (0 warnings), Jest 42 suites / 173 tests pass. This test was not run against the old code to prove it fails there.

New observations, not changed by this commit:
- **F-55:** on source details the full-width "معالجة المصدر" and "حذف المصدر" buttons wrap their two-word labels onto two lines even though the button is full width (`20-nobar-source-details.png`).
- **F-56:** on tab roots content is clipped about 65 px above the tab bar, so the last visible card is cut by a horizontal edge with an empty band under it (`17`, `18`). It looks like a shell or safe-area inset and belongs to the shell and tokens batch (MOB-P02-001).

Not verified for this change: the other tab roots (Plans, Quizzes, Account), the quiz-solve flow and account deletion (they previously passed `showCharacterBar={false}` and now use the same layout as every screen), the dark and fire themes, enlarged text, and hardware back behaviour.

## Shell, tokens and appearance: fifth emulator run, commit `1e43f05` plus a one-word chip label

Same emulator image and local backend (backend `ce57fb5`), fresh install, fresh student, app built from the worktree at `1e43f05`. Build note: the API origin is HTTP on the host loopback, so the build needs `EXPO_PUBLIC_APP_ENV=development`; Gradle does not treat that variable as an input, so the JS bundle task has to be forced to rerun (`:app:createBundleReleaseJsAndAssets --rerun`) after changing it.

| Check | Result | Evidence |
|---|---|---|
| Blank band under the header (F-56, top edge) | first Home card at y=338, was y=465 | `22` vs `17` |
| Empty band above the tab bar (F-56, bottom edge) | gone: Home and Library content reaches the tab bar | `22`, `23` vs `17`, `18` |
| Device night mode, preference "system" (new install default) | app switched to the dark theme immediately, no restart | `25` |
| Settings shows the four theme chips with the new one selected | yes | `24` |
| Login, Home, Library, Account still render and work | yes (login succeeded against the local backend) | `21`-`24` |

Defects found in this run, none fixed here:
- **F-55 (widened):** second word of content-sized Arabic labels is clipped, see DESIGN_DECISIONS section 6. Examples: login "كلمة" (`21`), theme chip "حسب" (`24`; the chip is now the single word "تلقائي", **not re-checked on the device**), source-details buttons (`20`).
- **F-57 (retracted in run 10):** I reported `OfflineBanner` as rendered nowhere because I searched `src` only; it is mounted in `App.tsx`. Its colours were fixed in code regardless.
- **F-58 (dark theme, `25`):** the Home hero title and body text are white-on-artwork and unreadable because the artwork is a light image; character artwork has opaque white backgrounds, so it shows as white boxes on dark cards. Both pre-exist and are art/layout work for the Home batch (F-08).

Automated at this commit: typecheck pass, lint pass (0 warnings), Jest 47 suites / 211 tests pass (new: contrast helpers, theme contrast for all three themes, typography, theme preference and migration, safe-area edge selection).

Not verified in this run: the dark theme beyond Home, the fire theme, enlarged text, hardware back, and the Plans, Quizzes tabs. The WCAG figures in DESIGN_DECISIONS are computed from the token values, not measured on screen.

## Bundled typeface and the F-55 experiments: sixth emulator run

Same emulator and local backend (backend `ce57fb5`), fresh install, student `mobile-fresh` (local test account). Build one is the app exactly as committed at `0b139a7`; builds two to six are throwaway copies with one change each (see DESIGN_DECISIONS section 6). All are local debug-style builds with cleartext HTTP to the host loopback, none was distributed. The first full build from a fresh copy took 2 h 10 min on this machine; later incremental builds took about a minute.

| Check | Result | Evidence |
|---|---|---|
| Bundled IBM Plex Sans Arabic loads and renders (login, Home, Account) | yes, shaping and diacritics correct | `26`, `27`, `28` |
| Theme chip "تلقائي" (one word) shows in full | yes | `28` |
| Login label "كلمة المرور" | **still shows "كلمة"** with the new font | `26` |
| Source-details buttons with the entrance animation off | **still wrap to two lines** | `29` |
| `writingDirection`, break strategy, hyphenation, weight, `lineHeight`, `letterSpacing` | none of them changes the clipping | table in DESIGN_DECISIONS section 6 |

Findings and status:
- **F-55 is open.** Six hypotheses were tested and rejected; the cause is unknown. This is an emulator observation (Android 15, software-rendered); nothing has been seen on a physical device.
- Home dark-theme hero legibility (F-58) and F-08 were fixed by the Home rebuild (`519b134`); the white boxes around character art remain.

Automated at `0b139a7`: typecheck pass, lint pass (0 warnings), Jest 48 suites / 213 tests pass (new: bundled font registration).

## Navigation: seventh emulator run, commit `4c82917`

Same emulator image and local backend (backend `ce57fb5`), fresh install, student `mobile-fresh`, app built from a worktree at `4c82917` (6 minutes with the warm Gradle cache). Local build with cleartext HTTP, not distributed.

| Check | Result | Evidence |
|---|---|---|
| Tab labels | الرئيسية، خطتي، اختباراتي، مكتبتي، حسابي (the Quizzes tab was "فاحص") | UI tree dump |
| Hardware Back on Library | goes to Home | observed |
| Hardware Back on Home | leaves the app (launcher in front) | `dumpsys` top activity |
| Subjects screen "بدء الاستخدام" then one Back | lands on the Home tab, tab bar visible, then the app exits: no leftover or duplicate Home on the stack | `31` |
| Plans tab | Today and Week buttons show next to "إنشاء خطة جديدة" | `30` |
| Header menu | only today, week, upload and account entries; no tab destinations, no "MVP Beta" | `32` |

New or changed findings:
- **F-55 widened:** "رفع مصدر" wraps to two lines inside a full-width header-menu row (`32`), so the clipping is not limited to content-sized text.
- The "تعديل" button of folder details renders as plain text next to the red "حذف" button (not captured, seen during navigation).
- The Khota hero card on the Plans tab fills the whole first screen; the Home rebuild (MOB-P01-006) is where this gets fixed.

Automated at `4c82917`: typecheck pass, lint pass (0 warnings), Jest 49 suites / 221 tests pass. New: `navigateToTab` against a real stack with nested tabs (4 cases) and tab Back behaviour; the router's replace-on-result cases. A mutation check (`popTo` swapped for `push`) made 3 of the 5 new navigation tests fail, then the original was restored. A probe file proved the ESLint rule fires.

Not exercised on device: replace-on-result after an AI job, the Quizzes tab content, `navigateToTab` from the source and folder delete flows, the other 40 stack routes (see SCREEN_ACCEPTANCE_MATRIX.md).

## Home rebuild: eighth emulator run, commit `519b134`

Same emulator image and local backend (`ce57fb5`). The APK was rebuilt from a fresh worktree; the first attempt failed because my manifest edit duplicated `usesCleartextTraffic` (the copied manifest already declares it `false`; flip it to `true` instead), the second built in 3 min 19 s. Synthetic data only: a plan "مراجعة الفيزياء" with two tasks for `mobile-ready` (seeded in the local database); `mobile-fresh` has no plan or quiz.

| Check | Result | Evidence |
|---|---|---|
| Returning student, first viewport | greeting, "لديك 2 من المهام اليوم", both tasks with إكمال/تخطي visible without scrolling | `33` |
| Scrolled to the end | Rasheed empty note, four quick buttons, last button fully above the tab bar (no clipped band) | `34` |
| Complete a task from Home | local backend accepted it; badge became "مكتملة", button "إعادة فتح" | `35` |
| Dark theme (device night mode), returning | all text readable; the old unreadable hero is gone | `36` |
| New student (no plan, no quiz), dark | one screen: explainer, primary "ارفع أول ملف دراسي", Rasheed note | `37` |
| Primary button | opens "رفع مصدر"; Back returns to Home | UI tree |

Automated: typecheck pass, lint pass (0 warnings), Jest 50 suites / 227 tests pass (6 new in `homeState.test.ts`). The screen itself has no render test.

New findings:
- **F-59:** the "تم تحديث المهمة" success card (`AppSuccessState`) is about 650 px tall with a large character image, so after one tap the tasks are pushed below the fold (`35`). It should become a one-line confirmation.
- **F-58 (changed):** the unreadable hero text is gone with the hero. What remains is that the character PNGs have opaque white backgrounds, so they sit in white boxes on dark cards (`36`, `37`); that needs transparent artwork, not code.
- The greeting uses the first word of the full name, so the seeded names show as "Ready" and "Fresh"; real accounts will show their own names.

Not exercised: the continue card (no in-progress quiz or running job existed), a real Rasheed advice card, loading/error/offline on Home, large text, the fire theme.

## Unified AI task form and manual create forms: ninth emulator run, commits `21798eb`, `bdeb804`, `3dc68f8`

Same emulator image, local backend (`ce57fb5`, AI service not running) and disposable accounts. Two APKs were built and installed: one from `bdeb804` (form and picker), one from `3dc68f8` (manual forms and error colour). Two synthetic sources were added to the test student (one `ready`, one `uploaded`).

| Check | Result | Evidence |
|---|---|---|
| Home "اختبار جديد" opens the unified Fahes form | intro, file list, count, question types, difficulty, topic, instructions | `38`, `39` |
| File list | shows `uploaded` and `ready` files (the first picker filtered on `ready` only and would have hidden every PDF; found by reading the backend status rules, fixed in `bdeb804`, test added) | `38` |
| Submit with no file | nothing sent; message under the list, red since `3dc68f8` (it was black on the earlier build: the form used a colour token that does not exist) | `40` |
| Submit with one file | one `POST /ai/jobs/`; stored job: `fahes_generate_quiz`, status `queued`, `source_ids ["69"]`, `question_count 10`, `question_types [mcq, true_false]`, `language ar`, project and subject set; app moved to the progress screen | `41`, database read |
| Khota form, subject only | one job: `khota_generate_plan`, start 2026-12-16, end 2026-12-22, 60 and 45 minutes, `subject_ids ["9"]`, no sources, the student's existing project reused (still one project) | `42`, database read |
| Folder first (Library, folder, "استخدام مع الشخصيات", Fahes) | form opens with the folder locked as scope ("سنستخدم كل ملفات هذا المجلد") and no file list | `43`, `44` |
| Manual quiz form | AI selector gone; pointer text and "إنشاء اختبار من ملفاتك" button present | `45`, `46` |
| Manual quiz submit, build `bdeb804` | `POST /quizzes/` returned **400**: the backend refuses a quiz without a project and the form sent none | Django log |
| Manual quiz submit, build `3dc68f8` | `POST /quizzes/` returned **201**; quiz details screen opened with the right title and subject | `47`, Django log |
| Manual plan submit, build `3dc68f8` | `POST /study-plans/` returned **201**; plan details opened, 0 of 8 tasks | `48`, Django log |

Not run: the same plan request on the old build (the 400 is confirmed for quizzes only; the plan serializer has the same rule in code). No AI job could complete because the AI service is not running, so the result screen after a finished job and the replace-on-result behaviour are not exercised.

Automated: typecheck pass, lint pass (0 warnings), Jest 53 suites / 252 tests pass. New: 17 in `taskPayload.test.ts`, 6 in `AITaskFormScreen.test.tsx` (double press sends once, checked by removing the guard; picker status filter), 2 in `QuizCreateScreen.test.tsx` (project in the payload, checked by removing it; nothing sent if the project step fails).

Findings from this run:
- **F-60 (new, real defect, fixed):** manual quiz and plan creation could not work against this backend because no project was sent. Fixed in `3dc68f8`. Whether the live backend (`0a86642`) has the same rule is not verified.
- **F-61 (new):** on the create and detail screens the character hero card is about 580 px tall (`45`, `47`, `48`), so the first fields or facts start below the middle of the screen. Quiz details also show the raw status word `draft` in English (`47`).
- **F-55 again:** the full-width primary button of the Fahes form reads "أنشئ" instead of "أنشئ الاختبار" (`39`), and the manual quiz button wraps onto two lines next to its icon (`46`). Cause still unknown.
- Still true: the manual quiz form label "عنوان الاختبار" renders as "عنوان" (`45`).

## Create and detail screens: tenth emulator run, commit `f971378`

Same emulator image, local backend (`ce57fb5`, no AI service) and accounts; APK rebuilt from `f971378`.

| Check | Result | Evidence |
|---|---|---|
| Character hero card on the manual quiz form | the picture is 88 dp beside the name; the hero now ends near y = 915 px instead of about 1385 px, and the first field "المادة" starts at y = 1190 px instead of about 1720 px | `49` (compare `45`) |
| Quiz details | hero, the quiz card, its facts and the start button fit on one screen; status badge reads "مسودة" instead of `draft` | `50` (compare `47`) |
| Confirmation after completing a task on Home | the card is about 330 px instead of about 650 px (small mark, two lines, one button), and the tasks are visible right under it | `51` (compare `35`) |
| Offline banner | with Wi-Fi and data off the dark banner "أنت غير متصل بالإنترنت..." appears at the top; after turning them on it is gone | `52`, UI tree |

Automated: typecheck pass, lint pass (0 warnings), Jest 55 suites / 255 tests pass (3 new: compact hero keeps a small, screen-reader-hidden picture; compact confirmation has text and an action and no large picture; the full version keeps its picture). The new tests were not run against the old code to prove they fail.

Corrections and new findings:
- **F-57 retracted:** `OfflineBanner` is rendered in `App.tsx` (my earlier search covered `src` only). It works on the device. Its only flaw seen: while it is showing, the navigator header adds its own top inset, leaving a blank band of about 150 px between the banner and the header (`52`). Cosmetic and only while offline.
- **F-62 (new):** a quiz with 0 questions still shows "ابدأ الاختبار" (`50`). Starting it would open an empty attempt; the button should be disabled with an explanation, or the quiz hidden until it has questions.
- **F-63 (new, existed before this change):** on the tab roots the header's menu and bell buttons touch the left screen edge (x = 0, the border is clipped), while on stack screens they have the normal margin (compare `33`, `51` with `49`, `50`).
- **F-55 again:** "ابدأ الاختبار" wraps onto two lines in a full-width button (`50`), and the label "عنوان" still lacks "الاختبار" (`49`).
- Not yet re-checked after this change: the plan create/detail screens, the task details screen, the quiz result screen, the other character screens that use the same hero card, dark and fire themes, large text.

## Quiz solving and results: eleventh emulator run, commits `784571a` and `b6d22f4`

Same emulator image, local backend (`ce57fb5`, no AI service). Seeded for `mobile-ready@example.com`: a published quiz "اختبار قوانين نيوتن" with four questions (two multiple choice, one true/false, one short answer) and an existing draft quiz with 0 questions. APKs rebuilt from `784571a` and then `b6d22f4`. Response shapes were recorded from the running backend: `POST /quizzes/{id}/start/` returns `{attempt_id, quiz (a quiz snapshot with questions, no attempt fields), questions, started_at, time_limit_minutes, status}`; `GET /quiz-attempts/{id}/` returns the attempt with `quiz.questions` and `answers`.

| Check | Result | Evidence |
|---|---|---|
| Start a quiz (before the fix) | the app shows "تعذر فتح التطبيق" (`TypeError: Cannot read property 'questions' of undefined`) at the moment `start/` returns 201 | `53`, device log |
| Start a quiz (after) | the solve screen opens on question 1 of 4, with the choices | `54` |
| Answer a choice | `POST /quiz-attempts/1/answer/` returns 200 and "تم حفظ الإجابة." appears | `54`, server log |
| Submit with unanswered questions | "أسئلة بلا إجابة: لم تجب عن 3 من 4 (الأسئلة: 2، 3، 4)" with "راجع الأسئلة" and "سلّم الآن" | `55` |
| "راجع الأسئلة" | jumps to question 1 | UI tree |
| Confirm "سلّم الآن" | `POST submit/` returns 200 (the server API refused the same call, 400, when the app sent an empty entry per unanswered question: reproduced with `curl`), and the result opens | server log |
| Result before the score fix | the score text read "4.00 / 1.00" for 1 of 4 (25%) | `56` |
| Result after the fix | "75%" and "3 من 4" in a compact card on the first screen | `58` |
| Review order | "أسئلة تحتاج مراجعة (n)" first, correct answers after; a question not answered says "لم تُجب عن هذا السؤال" | `57`, `58` |
| Retake | "أعد هذا الاختبار" opens the quiz details; the attempts count went from 1 to 2 | UI tree |
| Draft quiz with 0 questions | "لا توجد أسئلة في هذا الاختبار بعد، لذلك لا يمكن بدؤه." and a disabled start button | `59` |

Automated: typecheck pass, lint pass (0 warnings), Jest 59 suites / 264 tests pass. New tests: answered-only payload and unanswered positions, start-blocked reasons, score formatting, the start-response cache (shape taken from the real response), and the solve screen (confirmation, one submission on a double press, already-submitted opens the result). Reintroducing three of the defects (cache seeding, no filter of unanswered answers, no in-flight guard) made 4 tests fail; restored, all pass.

Findings:
- **F-64 (fixed, `784571a`):** the start mutation stored `response.quiz` (a quiz snapshot) as the attempt, so the solve screen crashed on every start. The attempt is now fetched on its own.
- **F-65 (fixed, `784571a`):** submit sent an entry for every question, and the backend refuses an empty one (400 "Either selected_choice or text_answer must be provided."), so any quiz with an unanswered question could not be submitted.
- **F-62 (fixed, `784571a`):** start is disabled with a reason for archived, empty and draft quizzes (the backend refuses to start a quiz that is not published).
- **F-66 (fixed, `b6d22f4`):** "1.00 / 4.00" was displayed "4.00 / 1.00" because the bidirectional algorithm reorders a slash between numbers in an Arabic line. The score is now "1 من 4".
- **Layout jump (fixed, `b6d22f4`):** the "saved" line moved the buttons down by about 115 px; its height is now reserved.
- **F-67 (open, backend):** the recommendations on the result are English strings from the backend ("Review the questions you answered incorrectly.") (`57`). Same family as F-52.
- **F-68 (open, backend):** for a short-answer question the result gives no correct answer (the app shows "غير متاحة"), and grading looks like an exact comparison: "F ma" was marked wrong against the explanation "F = m a" (`58`). Not confirmed in the backend code.
- **F-69 (open, small):** the gold bar inside each choice card on the solve screen looks like a decorative thread that is wider when selected (`54`); I did not check whether it is intended. The compact result mark shows a green "+" (`58`).
- **F-55 again:** "ابدأ" only (second word cut) on the disabled start button (`59`).
- Not verified: the answer text restoring after leaving and returning to a quiz (MOB-P06-002), the timed-quiz countdown and auto-submit, resuming an attempt from the list (MOB-P06-001), "ترك المحاولة", an expired-attempt response, a time-limited quiz, dark and fire themes, large text.

## Plans tab, week, details and plan form: twelfth emulator run, commit `149e3cd` plus the task-count fix

Same emulator image and local backend (`ce57fb5`, no AI service). Seeded for `mobile-ready@example.com`: two active plans (2 and 8 tasks, 16-23 December 2026) with tasks on consecutive days, three of them on the 16th. APK built from `149e3cd`.

| Check | Result | Evidence |
|---|---|---|
| Plans tab before | the hero, two shortcut buttons and a full-screen "تصفية الخطط" block come first; the two plans start about two screens down; the filter chips wrap with "الملغاة" alone on a second line; "البحث الحالي: بدون بحث" and a "مسح البحث" button show with no search | `60`, `61` |
| Plans tab after | a row "اليوم - 2 من 3 مهام مكتملة · 1 ساعة و45 دقيقة" with a progress bar, then "الأسبوع" and "خطة جديدة", a search field, one line of filter chips (scrolls sideways), and the first plan card is on the first screen | `62` |
| Week plan | weekday names in Arabic with "17 ديسمبر" instead of the ISO text; all of the day's tasks are listed | `63` |
| Skip wording | after "تخطي" the task shows "متخطاة" with "إعادة فتح" (it showed "مؤجلة"); `POST /study-tasks/6/skip/` returns 200 | `65`, server log |
| Plan details | the bottom has only "حذف الخطة": the disabled "تعديل الخطة سيضاف لاحقًا" button is gone | UI tree, `64` |
| Plan form | each date shows its readable form under the field ("16 ديسمبر 2026"); "شهر" sets the end date to 2027-01-15 and shows "15 يناير 2027" | `66`, UI tree |

Automated: typecheck pass, lint pass (0 warnings), Jest 64 suites / 276 tests pass. New tests: the today line, the plans tab (today row, no "current search" text, plans listed, opening today's tasks), the date-keyed today cache key and that the shared prefix still invalidates it, Arabic-Indic digits (and that a date typed with them passes the date check), the Arabic task-count agreement. The new tests were not run against the old code to prove they fail.

Findings:
- **F-70 (fixed):** the week screen said "1 مهام" (`63`); counts now agree with the noun (مهمة واحدة / مهمتان / 3 مهام / 11 مهمة). Fixed after the device run; not re-checked on the device.
- **F-71 (fixed, code and device):** the skip button is "تخطي" but the result label was "مؤجلة" (postponed), in four places.
- **F-72 (open, small):** on the new plans row, "الأسبوع" and "خطة جديدة" do not share the row's width evenly and leave an empty gap (`62`); the `flex: 1` style does not reach the button's outer view.
- **F-73 (open):** the plan and task cards show a gold bar above each title (`64`), the same decoration as on the solve screen choices (F-69); not checked whether it is intended.
- **Not verified (carried from the plan):** the "empty week" navigation (no empty week was seeded), pull-to-refresh on the new tab, the midnight change of the today key, the task details screen, delete-plan navigation, plan filters and search on the device, typing Arabic-Indic digits on the device (unit-tested only; `adb input text` cannot type them), the AI-job route of "خطة جديدة" beyond opening the form, dark and fire themes, large text. MOB-P06-008 (pagination and debounced search) and MOB-P06-011 (recommendations) were not started.

## Account and support: thirteenth emulator run, commit `5cf3eb2`

Same emulator image, local backend (`ce57fb5`, no AI service), account `mobile-ready@example.com`. APK built from `5cf3eb2` against the local backend.

| Check | Result | Evidence |
|---|---|---|
| Account tab before | a full-width card of four theme chips (the fourth wraps alone) is the first thing; no name or email; the list starts below the first screen | `67` |
| Account tab after | an identity card first (initial, name, email, "عرض الملف الشخصي وتعديله"), then "الدراسة" (4 rows), "المساعدة" (2), the theme as one line of chips under "التطبيق"; the version line is at the bottom of the page (not viewed: the screenshot ends above it) | `68` |
| Subscription | "طلبات الذكاء الاصطناعي · 2 من 20", "المساحة المستخدمة · 0 ميغابايت من 200 ميغابايت"; plan limits with units ("200 ميغابايت", "50 ميغابايت"); one scroll, no inner scroll area | `69` |
| Start failure state | with the backend down at launch the app showed "تعذر بدء التطبيق - تعذر الاتصال بالإنترنت" with a retry button; after the backend returned, retry-by-relaunch reached the app (observed by accident when the backend processes had ended overnight; not a planned test) | screenshot not kept |

Automated: typecheck pass, lint pass (0 warnings), Jest 69 suites / 286 tests pass. New tests: Arabic units and "N من M" text, Arabic role names, support category names and message-count agreement, the app version helper, and two notification tests (the result opens when marking as read fails, and the normal path). The new tests were not run against the old code.

Not viewed on a device in this run: support tickets (list, create, close confirmation), notifications, About, privacy and terms, profile (role row), organization join, the version line. Their changes are covered by unit tests or by reading the code only.

Findings:
- **F-74 (open, owner content):** privacy and terms still need the owner's final text and publication date; the placeholder date line is now hidden instead of shown as "[أدخل التاريخ هنا قبل النشر]". About no longer says "MVP Beta".
- **F-75 (open, B-02):** account deletion is still absent (route unregistered, no backend re-authentication step); nothing was added to the Account tab.
- **Not done:** profile edit as one flow with partial-failure messages (MOB-P07-001), setup screens (002), notifications pagination and grouping (005), support pagination (009), organization join stable keys and per-code errors (008).
- **F-55** did not show on these screens in the screenshots taken.

## Not verified

Tab roots other than Home and Library, Plans, Quizzes, Account, AI jobs, themes (dark, fire), enlarged text, keyboard-avoidance on the other forms, hardware back behaviour, reduced motion, screen-reader order, rapid repeated taps, expired-token refresh on device, offline reconnect during a request, performance. A physical device and a staging API were not used.

## Evidence files

`evidence/67`-`69` (account run, `5cf3eb2`), `evidence/60`-`66` (plans run, `149e3cd`), `evidence/53`-`59` (quiz solving and results run, `784571a`, `b6d22f4`), `evidence/49`-`52` (create and detail screens run, `f971378`), `evidence/38`-`48` (task form and manual forms run, `21798eb` to `3dc68f8`), `evidence/33`-`37` (Home run, `519b134`), `evidence/30`-`32` (navigation run, `4c82917`), `evidence/26`-`29` (typeface run, `0b139a7`), `evidence/21`-`25` (shell and appearance run, `1e43f05`), `evidence/17`-`20` (bar removed, `ffde8b9`), `evidence/12`-`16` (F-51 run, `eacc1cf`), `evidence/08-onboarding-after-rtl.png`, `09-login-after-rtl.png`, `10-home-after-rtl.png`, `11-library-after-rtl.png` (RTL fix, `9651977`), and `evidence/01-login-before.png`, `02-home-after-login.png`, `03-library-empty.png`, `04-upload-form.png`, `05-upload-form-character-bar-overlap.png`, `06-upload-project-required-error.png`, `07-upload-success-source-details.png`. All show disposable local accounts only.

## Run 14: release 1.1.1, label clipping (emulator, signed release APK, no backend)

- Environment: Android 15 x86_64 emulator, light theme, the signed production-config release APK installed over 1.1.0 with `install -r` (upgrade between builds of this app worked). No backend was reachable, so only screens before sign-in were checked.
- **Before:** login label "كلمة" instead of "كلمة المرور" (`70`). **Only `letterSpacing` change:** still clipped (`71`). **Label and button layout change:** "كلمة المرور" whole on login (`72`); every label whole on registration including "تأكيد كلمة المرور" and "رقم الهاتف" (`73`).
- Jest 70 suites / 289 tests, typecheck and lint clean. The new AppText tests check that letterSpacing is not set and that the weight lives in the font family; they do not check the on-device layout.
- **Not re-checked on the device:** the quiz "ابدأ الاختبار" button, the Fahes form button, the header menu rows, badges, tab labels. F-55 stays open for content-sized text outside labels and buttons.

## Run 15 — V1 scope gating (phase 1), 22 Dec 2026

Build: commit `4429c67` on `feat/v1-phase1-20261222`, release variant, `x86_64` only,
debug-signed (emulator check, not a distributable artifact). Emulator `baraq_test`,
Android 15, 1080x2400, headless. API origin `https://api.baraqapp.com`.

| Check | Result |
|---|---|
| `tsc --noEmit` | clean |
| `eslint . --max-warnings=0` | clean |
| Jest | 368 tests, 93 suites, all pass |
| New: `src/navigation/__tests__/v1Scope.test.ts` | asserts every out-of-scope flag is off |
| Gradle release build | BUILD SUCCESSFUL, 86 MB (x86_64 only, unminified debug-signed) |
| Install and launch | installed, `MainActivity` resumed, no FATAL or ReactNativeJS error in logcat |
| Login screen | renders correctly: Arabic RTL, no clipped labels — evidence 74 |

**Verified at runtime:** the build produced from the phase-1 commit installs, starts and
renders without error.

**NOT verified at runtime, and why:** the tab bar, the قريباً strip, the balance counter and
the absence of the gated routes all sit behind authentication. Checking them needs a student
session, and this project does not create accounts on production to serve a test. They remain
covered by the unit test above and by static review only.

Two notes for whoever runs this next:

- The shared `node_modules` is a junction, so `expo/AppEntry`'s relative `../../App` resolves
  outside the project and Metro fails. The build worktree carries a local `index.js` entry
  (uncommitted) to keep resolution inside it.
- The native build and a running emulator together exhaust memory on this machine: clang dies
  with `LLVM ERROR: out of memory`. Stop the emulator first, build with `--max-workers=2`, then
  start it.

### Run 15b — signed in, 22 Dec 2026

The owner signed in on a windowed emulator; everything below was then driven
through the UI against production (`https://api.baraqapp.com`), read-only apart
from the account's own study profile, which the owner authorised.

| Check | Result |
|---|---|
| Tab bar | five tabs: الرئيسية، خطتي، **خُلاصتي**، مكتبتي، حسابي — evidence 76 |
| P1-04 خُلاصتي tab | opens, lists a real summary with its status — evidence 77 |
| P1-06 balance counter | **absent**, as designed: the wallet is closed server-side, and a "0" would read as "you are out of credit" |
| P1-07 قريباً strip | فاحص، رشيد، صدى, muted, not pressable — evidence 76 |
| Quick start | ملخّص جديد، خطة جديدة، رفع ملف، مكتبتي — no quiz entry |
| Header menu | التعلم (مهام اليوم، خطة الأسبوع، رفع مصدر) and الحساب — no quizzes, recommendations or organisations |
| Deep links | `RootNavigator` maps only `reset-password`, so no gated screen is addressable by link |

Two scope leaks the device run caught, both fixed in `66ee48b`:

- **Settings still offered الانضمام لجهة تعليمية.** The route is unregistered in
  the V1 build, so the row was a button that did nothing. Tapped on device to
  confirm: the screen did not change. The row now sits behind the same flag as
  the route.
- **The profile setup screen was branded with Rasheed**, labelled متاح جزئيًا,
  advertising a character this build hides — and its copy promised quizzes. It
  now carries a plain header where Rasheed is disabled.

This is the general lesson of the run: gating a route is half the job. The
entry points that navigate to it have to go behind the same flag, or the
student meets a dead control.

### Blocker found: no new student can finish onboarding on production

Not caused by this branch. The chain, each link verified:

1. The grade field is mandatory — saving it empty is refused with أدخل الصف الدراسي.
2. `SubjectsSelectionScreen.tsx:38` passes the student's free-text grade into the
   subjects query.
3. `apps/subjects/views.py:60` filters `grade_level__iexact=grade_level`.
4. Of the eight active subjects in production, **seven have an empty
   `grade_level`** and the eighth is `'اول'`.

So any grade a student types — including the app's own placeholder example,
الصف الثاني عشر — matches nothing, the subject list is empty, and بدء الاستخدام
cannot proceed because it requires one subject. The account is stranded in
onboarding. Typing `اول` was the only way through, and it surfaced exactly one
subject, which is the proof.

Cheapest fix: stop sending `grade_level` as a filter (the stage alone is enough).
Alternatives: make the filter tolerant of blank values, or fill the grade on the
subject records.

### Run 16 — the onboarding fix, 22 Dec 2026

Commit `76901e5`. `tsc` clean, `eslint` clean, **370 tests in 94 suites pass**,
including a new one asserting the catalogue filters never carry a grade.

**Measured against the live production data** (read-only Django shell, stage
بكالوريا):

| Filter | Subjects returned |
|---|---|
| stage only — what the client now sends | **8** |
| stage + `الصف الثاني عشر` (the app's own placeholder example) | 0 |
| stage + `الثاني الثانوي` | 0 |
| stage + `Test Grade 12` | 0 |
| stage + `اول` | 1 |

That is the defect and its fix in one table: every grade a student would
plausibly type returned nothing, and the stage alone returns the whole
catalogue.

**On-device verification of this commit: NOT DONE.** The emulator will no
longer cold-start the app. A fresh install hangs on the splash screen, and the
React instance is torn down in a loop — expo-updates fails to load its embedded
update, and `App.tsx`'s `Updates.reloadAsync()` RTL flip compounds it. This is
not the fix: **the known-good `qa-release-x86_64.apk` from 21 Dec hangs exactly
the same way on a fresh install.** Run 15b only succeeded because the build was
installed *over* an existing app that already carried the RTL flag and an
expo-updates database.

Two things follow, neither of them about this commit:

- Cold start on a first install deserves its own investigation on a real
  device. If it reproduces there, a student installing Baraq for the first time
  sees a splash screen that never ends.
- The comment at `App.tsx:22` claims the RTL reload "can never loop". It can:
  `Updates.reloadAsync()` reloads the JS bundle without restarting the process,
  so `I18nManager.isRTL` is still false when the new bundle evaluates.

### Run 17 — the onboarding fix verified on device, 22 Dec 2026

Commit `6eaf189`, release build, clean install on a **wiped** emulator (the
device was factory-reset first, so nothing carried over from earlier runs).

| Check | Result |
|---|---|
| Cold start, fresh install | reaches the login screen — evidence below |
| Sign-in (owner, production account) | lands on Home |
| اختيار المواد with the account's grade still `اول` | **all 8 subjects listed** — evidence 78, 79 |

That last row is the proof. The account's grade is unchanged from Run 15b, and
under the old code that exact grade returned **one** subject. It now returns the
whole catalogue: التاريخ، الجغرافيا، الرياضيات - الجبر، الرياضيات - الهندسة،
الفيزياء، الكيمياء، اللغة العربية، علم أحياء.

### Root cause of the cold-start hang — a build recipe fault, not the product

Run 16 reported the hang as unexplained. It is now explained, and the earlier
worry that it might strand real students is **withdrawn**.

From the device log:

```
Error: EXPO_PUBLIC_API_BASE_URL is not configured.
  at normalizeApiBaseUrl
```

`EXPO_PUBLIC_API_BASE_URL` is defined only in `eas.json` build profiles. A local
`gradlew assembleRelease` does not read `eas.json`, so Metro inlines an empty
value and `src/config/env.ts:14` throws while the module is still loading. No
screen has rendered yet.

What turns a one-line fault into an endless splash is expo-updates: it catches
the startup exception, tries to "recover" by fetching a new update, fails, tears
the React instance down, and retries — forever. Nothing is shown to the user.

**Controlled comparison, same wiped device, minutes apart:**

| Build | ReactInstance teardowns | Outcome |
|---|---|---|
| published 1.1.1 (EAS) | **0** | starts, shows onboarding |
| local `qa-release-x86_64.apk` (21 Dec) | **16** | endless splash |
| this build, rebuilt with the variable set | 0 | starts, shows login |

Two things to carry forward:

- **Build recipe:** any local Gradle build of this app needs
  `EXPO_PUBLIC_API_BASE_URL` set in the environment. Without it the APK looks
  fine, installs fine, and never starts.
- **Product resilience (worth its own ticket):** any JS startup throw becomes a
  silent infinite splash, because the recovery loop neither gives up nor tells
  the user. This time the cause was a bad build, but the next cause would hide
  the same way. A bounded retry and an explicit error screen would make it
  visible.

### Run 18 — P1-08 size work, 23 Dec 2026

Commit `7b02ad4`, signed release builds, clean build directory, verified on a
wiped emulator.

| Artifact | Size | Target 40-45 MB |
|---|---|---|
| published 1.1.1, three ABIs | 114.0 MB | - |
| 1.2.0 arm64-v8a, artwork as shipped | 86.3 MB | not met |
| **1.2.0 arm64-v8a, artwork resized** | **58.1 MB** | **not met (49% off 1.1.1)** |

Signing certificate `3fc35383...ea72`, identical to the published release, so
the artifact updates an installed 1.1.1 in place.

#### WebP was tried and reverted

Converting the artwork to WebP reached 39.6 MB, inside the target, and the
APK contained all 60 files. **Nothing rendered.** expo-updates lists every
embedded asset with its type in `assets/app.manifest` and resolves it as
`android_res/drawable/<name>.<type>`; the manifest still said `png` after a
clean build, so every lookup missed. Side by side on the same emulator:
published 1.1.1 drew the logo, the character and the background; the WebP
build drew none of them (evidence 82).

A build can pass, sign correctly and hit its size target while being
completely broken. Only looking at the screen caught it.

#### What was done instead

The format stays PNG, so asset resolution is untouched, and the pixel count
comes down. Characters and empty states were stored at 1254x1254 and slide
artwork at 941x1672, while a 1080-wide phone draws them at roughly 400-500 px.
Capping the long side at 760 (1080 for full-bleed backgrounds) took the assets
from 94.9 MB to 31.2 MB with no colour loss, indistinguishable at the size a
phone actually draws. A 256-colour palette was measured too (92% off) and
rejected: visible dithering on the characters' smooth surfaces.

#### Why the target is still missed

With the artwork at 28.6 MB, the remaining weight is no longer art:

| Part | MB |
|---|---|
| res (art) | 28.6 |
| dex (code) | 25.2 |
| lib (native) | 16.1 |

Reaching 40-45 MB now needs either lossy images, the route that just broke
rendering, or R8 code shrinking, which is not enabled. R8 removes what it
believes is unused, and React Native reaches for classes reflectively that the
analysis cannot see, so it can break one screen without failing the build --
the same silent failure mode that cost three build cycles here. It deserves
its own pass with every route checked on a device, not a change made just
before a release.

#### Character colours, verified on device

| Character | Colour | Badge on device |
|---|---|---|
| خُطى | red `#C92A35` | red (evidence 80) |
| خلاصة | pink `#D6417F` | pink (evidence 81) |

The kholasa slide had been wearing sada's purple, and addressed her in the
masculine. Both came from the slide restating by hand what `CHARACTERS`
already declares; the badge now reads the character's own colour, and tests
hold the five characters to the colours they are known by.

Checks: `tsc` clean, `eslint` clean, **95 suites / 373 tests pass**.

### Run 19 — 1.2.0 published, 23 Dec 2026

Built from `6de7b71` with all three ABIs, signed with the release key, and
published to the self-hosted download page.

| | Value |
|---|---|
| versionName / versionCode | 1.2.0 / 10200 |
| ABIs | arm64-v8a, armeabi-v7a, x86_64 |
| Size | 86.0 MB (published 1.1.1: 114.0 MB, 25% smaller) |
| Signing cert | `3fc35383...ea72`, same as 1.1.1 |
| SHA-256 | `69eb39f81792444047b6db829ea07493f29c9ee8e8a33564307ce0cf22ffb1f8` |

Verified before publishing: installed published 1.1.1 on a wiped emulator,
then updated in place to 1.2.0 (versionName went 1.1.1 -> 1.2.0 without an
uninstall), launched it, and confirmed the artwork renders and khota's badge
is red (evidence 83). Verified after publishing: downloaded the APK over the
public URL and recomputed its SHA-256, which matched.

#### Two defects the pre-publish check caught

The android directory used for these builds is copied from the December QA
worktree, and it does not read app.json. Two things that live in app.json had
therefore never reached any APK built this way:

- **Version.** `app/build.gradle` hardcodes the version, and it still said
  versionCode 2 / 1.0.1. Published 1.1.1 is versionCode 10101, so Android
  would have refused the install as a downgrade: the update would have failed
  for every student, with no useful message. Set to 10200 / 1.2.0.
- **Blocked permissions.** app.json blocks SYSTEM_ALERT_WINDOW and the two
  legacy storage permissions, but the native manifest still declared all
  three, so the hardening commit had never affected a shipped artifact. Added
  `tools:node="remove"` for each; `aapt2 dump permissions` now reports none.

Any future build from this directory needs both checked. `aapt2 dump badging`
takes a second and is the only thing that catches the version one.

