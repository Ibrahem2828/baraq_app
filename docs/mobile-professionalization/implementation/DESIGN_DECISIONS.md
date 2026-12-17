# Design decisions (implementation)

Decisions taken while implementing the plan, with the reason and the evidence level. Plan IDs refer to
[../02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md](../02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md). Where a decision
revises the plan, the revision is stated.

Evidence levels: **device** (seen on the Android emulator), **unit** (automated test), **code** (read from source only).

## 1. Visual direction

Keep the existing Baraq identity (deep navy `#17233B`, restrained gold `#E2A72E`, character accents) and make
it calmer rather than new: more content in the first viewport, fewer competing chrome layers, readable text on
every surface. No new component library and no new design system was introduced; existing primitives were
fixed in place (see the migration map for what remains).

## 2. Navigation: no global character bar (F-06, MOB-P01-001) - device

The 96 dp character bar was removed. It covered content and swallowed taps (a tap on the Physics subject
button opened Fahes). Each enabled character stays reachable from a screen that explains it: Home cards,
the Plans and Quizzes tabs, and Library actions. The characters hub and the Khota and Fahes landing screens
were retired in the next step (2a).

## 2a. Each main tab exists once (MOB-P01-003..005, 008) - unit, device

Home, Plans, Quizzes, Library and Account are registered only inside `MainTabs`. Before, the stack also held a
second copy of five of them (`Home`, `StudyPlans`, `QuizList`, `Sources`, `Settings`), and 27 call sites reached the
tab screens by those names, which pushed a headerless duplicate without the tab bar on top of the real one.

- **`navigateToTab(navigation, tab)`** (`src/navigation/navigateToTab.ts`) dispatches `StackActions.popTo("MainTabs",
  { screen: tab })`: it pops back to the existing `MainTabs` and selects the tab; if `MainTabs` is not on the stack yet
  (profile setup as the first screen) it opens it. It works from a stack screen or a tab screen because the action
  bubbles up. A mutation check showed the tests fail if `popTo` is replaced by `push`.
- **Lint guard:** `no-restricted-syntax` rejects `navigate`/`replace`/`push` with `Home|Plans|Quizzes|Library|Account`
  as the route name (proved with a probe file that the rule fires).
- **Retired screens:** `CharactersHubScreen`, `KhotaScreen`, `FahesScreen` (each only linked to screens that already
  have a home). Their unique entries moved: "مهام اليوم" and "خطة الأسبوع" are now buttons at the top of the Plans
  tab. `Rasheed` stays a stack screen reached from Home. The unused `route` field of the character data was removed.
- **Header menu** keeps only destinations that are not tabs (today, week, upload, profile, subject choice, about,
  logout). The "MVP Beta" badge was removed from it; the About screen text still says "MVP Beta" (account batch).
- **Quizzes tab** is labelled "اختباراتي" (it was "فاحص"); the other four labels already matched the plan.
- **Back:** the tab navigator sets `backBehavior="initialRoute"` so Back on another tab goes to Home, then leaves
  the app. The AI progress screen replaces itself with the finished result (`replaceCurrent`), so Back from a result
  does not land on a finished job.
- **Device result** (emulator, local backend, fresh student): the tab bar reads الرئيسية، خطتي، اختباراتي، مكتبتي، حسابي.
  Hardware Back on Library went to Home, and Back on Home left the app. From the subjects screen (a stack screen reached
  from the Account tab), "بدء الاستخدام" ended on the Home tab with the tab bar visible, and one Back then left the
  app, which shows the stack held only `MainTabs` (the old duplicate `Home` would have needed two). The Plans tab shows
  the new Today and Week buttons and the slimmed header menu has no tab entries and no badge (`evidence/30`-`32`).
  **Not exercised on device:** the replace-on-result behaviour (no AI job was run, unit tests only), the Quizzes tab
  content, and `navigateToTab` from the delete flows of sources and folders.
- **Not done here:** MOB-P01-003's segmented Plan/Quiz tab content (the character content is not merged into the tabs
  beyond the two buttons), MOB-P01-006 (Home rebuild), MOB-P01-007 (one AI task form), and the part of MOB-P01-009
  that separates deferred Kholasa and Sada route types. `AccountDeletion` is typed but not registered and was left
  alone because its contract is incomplete. Deep links are unchanged: only the password-reset link exists.

## 2b. Home shows the next useful action (MOB-P01-006) - unit, device

- **Before:** a hero with text over artwork, four stat cards (zeros while loading or on error), four character cards with 2-3 buttons each. The first screen held no task and no next step.
- **Now:** a one-row greeting, then by state:
  - *new student* (both plan and quiz counts known to be 0): a three-step explainer with one primary button "ارفع أول ملف دراسي", and a Rasheed note that advice comes after the first quiz;
  - *returning student*: "اليوم" (up to 3 tasks, done/skip/reopen as before), "تابع" (an in-progress quiz attempt, or the newest AI job the server says is still running), "نصيحة رشيد" (the newest recommendation, or an empty note), and four quick buttons.
  - The profile and subjects nudges are one small card above everything, shown only when needed.
- **Why counts decide "new":** `resolveHomeMode` returns `loading` or `unknown` when a request is pending or failed. A failed request therefore shows a retry state instead of the first-use screen or a zero (the old stat cards showed 0 on error).
- **Removed:** the stat cards, the character cards, the hero, the English "Baraq Home" badge. `StatCard` and `FeatureCard` remain exported but unused on Home.
- **Data used (no new endpoints):** `useStudyPlansQuery`, `useQuizzesQuery`, `useQuizAttemptsQuery({status:"in_progress"})`, `useRecommendationsQuery`, `useTodayPlanQuery`, and the locally tracked AI job ids (`useLatestActiveAIJob`, which re-reads the job from the server and hides finished ones).
- **Device result (run 8, emulator, local backend):** new-student view fits one screen; returning view shows two seeded tasks in the first viewport and marking one done updates its badge to "مكتملة" with "إعادة فتح" (real PATCH to the local backend); the upload button opens "رفع مصدر" and Back returns to Home; dark theme has readable text everywhere (`evidence/33`-`37`).
- **Not exercised:** the continue card, a real advice card, the loading/error/offline states, 1.3x text.

## 2c. One form per AI task, one place to start it (MOB-P01-007) - unit, device

- **Before:** a student could start a quiz or a plan in four ways (character screen, source screen, folder screen, the manual create forms) and each behaved differently. The source and folder screens created the AI job directly, with no input at all, and the manual create forms carried a "generation type" selector whose AI choice the backend cannot serve: `POST /study-plans` with `generation_type: "ai"` is always rejected, and `POST /quizzes` accepts it but nothing ever generates the questions.
- **Now:** `AITaskForm` (route params: character, optional source or folder) is the single place to start a Fahes, Khota or Rasheed job. Every entry point opens it; a source or folder only pre-fills its scope. Kholasa and Sada keep their direct path because they stay gated.
- **Scope rules follow the backend:** one folder sends `collection`; one file sends `source`; several files send `source_ids` (they are mutually exclusive); a project is sent only when there is no file or folder, and it is found or created from the subject by the same helper as the first upload (D-03), so the student never meets the word "project".
- **Fields per character, only what the backend accepts:** Fahes: count 3-50, question types, difficulty, topic, instructions. Khota: subject, plan length (week, two weeks, month, mapped to an end date), daily minutes, session minutes. Rasheed: an optional goal. Limits and validation messages are in one tested module (`taskPayload.ts`).
- **Files offered:** `ready` and `uploaded`. Non-text files stay `uploaded` once stored and the backend accepts them; filtering on `ready` alone hides every PDF.
- **Manual forms:** the AI selector was removed. A line says the form is manual and a button leads to the AI form. Manual quiz and plan creation now send the student's project (see QA run 9: before this they got a 400).
- **Honest limits:** no progress percentage is invented; the screen after submit is the existing job progress screen. A completed job's result screen was not exercised because the local AI service is not running.

## 2d. The character hero is identity, not content (F-61, F-59) - unit, device

- **Before:** every create, detail and list screen that uses `CharacterHeroCard` opened with a full-width 220 dp picture, so the first field or fact started below the middle of the screen. The "compact" success confirmation was still a page-sized card (96 dp picture, centred text, full-width button).
- **Now:** the hero is an 88 dp picture beside the badges and the character name, with the screen's title and description below; the picture is hidden from screen readers. The compact confirmation is a 40 dp mark with its text beside it and a small action under it. The full (non-compact) confirmation is unchanged.
- **Quiz status** is shown in Arabic (مسودة / منشور / مؤرشف); the backend sends English words and the screen maps them.
- **Device result (run 10):** the manual quiz form's first field moved up by about 530 px, the quiz details screen fits on one screen, and the Home confirmation card is about half its former height.
- **Not decided here:** whether list screens should drop the hero entirely (they still show it, now small), and what to do for the opaque white backgrounds of the character PNGs (F-58, needs art).

## 2e. A quiz attempt: send only what was answered, ask before leaving gaps (F-64..F-66, MOB-P06-001/003/004) - unit, device

- **Before:** starting an attempt crashed the solve screen (the attempt cache held the quiz snapshot); submit sent an empty entry per unanswered question, which the backend refuses, so a quiz could only be submitted with every question answered; the score read "4.00 / 1.00" for 1 of 4; the review listed every question in order with "الإجابة الصحيحة: غير متاحة" under the answered ones.
- **Now:** the attempt is fetched on its own after start. Submit sends only answered questions and, when some are missing, asks once ("لم تجب عن 3 من 4 (الأسئلة: 2، 3، 4)") with two actions: review (jumps to the first gap) or submit now. One submission at a time; if the server says the attempt is already submitted the app opens its result. A quiz that cannot be started (draft, archived, no questions) says why and disables the button.
- **Result:** the score and percentage are in a compact card on the first screen; "أسئلة تحتاج مراجعة" (wrong and unanswered) comes first, correct answers after; the correct answer is shown only where the student was wrong; a retake button opens the quiz details. The score is written "1 من 4", because a slash between numbers is reordered in an Arabic line.
- **Not decided / open:** answer persistence across leaving the screen (MOB-P06-002), timer behaviour, backend-owned English recommendations and the missing short-answer key (F-67, F-68).

## 2f. The plans tab opens on today and the plans (MOB-P06-006/007/009/010) - unit, device

- **Before:** a hero, shortcuts and a filter block of a full screen came before the first plan; "البحث الحالي: بدون بحث" and a clear-search button showed with no search; skipped tasks read "مؤجلة" under a "تخطي" button; the week screen showed raw dates and "1 مهام"; plan details carried developer wording ("الباك") and a disabled "edit later" button; dates were typed as `YYYY-MM-DD` only.
- **Now:** the tab starts with a row for today (done of total, planned time, a progress bar) that opens today's tasks, then the week and new-plan buttons, a search field and one line of filter chips, then the plans. No hero on this tab; the character identity is in the tab and the screens it opens. Skipped tasks are "متخطاة". The week screen shows readable dates, every task of a day, and keeps its week buttons when a week is empty. Plan details drop the developer text and the dead button and tolerate an unknown status, difficulty or a missing subject. Today's plan is cached per local date. The plan form shows each date in words, accepts Arabic-Indic digits and has week / two weeks / month buttons for the end date.
- **Not decided:** a real date picker (needs a native module and a rebuild; the buttons and the readable date were chosen instead), pagination and debounced search (MOB-P06-008), whether list tab roots elsewhere should drop their hero too.

## 2g. The Account tab starts with the student (MOB-P07-004, 003, 009, 005)

- **Before:** the tab opened on a full-width theme card; the student's name was nowhere on it; subscription figures read "12.4 MB / 50" in Latin units; support categories showed raw keys ("technical"); a support ticket closed on one tap and a failure was silent; a failed "mark as read" stopped a notification from opening its result; About said "MVP Beta" and the legal pages showed a bracketed placeholder date.
- **Now:** an identity card first, then four titled groups (study, help, app, account); the theme is one line of chips inside "التطبيق"; the version is the last line. Usage and limits are written in Arabic units with "N من M". Support shows Arabic category names and counts, asks before closing and shows the failure. A notification always opens its result. About shows the version; the legal pages show no date until the owner supplies one.
- **Version source:** `app.json` (read by `src/config/appInfo.ts`), so the number shown is the one the Android build is stamped with. No new package.
- **Not decided:** the owner's legal text, the retention statement, account deletion (needs B-02), whether "مساحات العمل" should stay now that the app manages projects (kept, last in the study group).

## 3. Right-to-left: native RTL only (F-02, MOB-P02-002) - device, unit

`App.tsx` forces native RTL, so React Native already mirrors `row`, flex alignment and start/end props.
The direction helpers in `src/config/rtl.ts` are therefore *logical* (same value in both modes) and never add a
manual `row-reverse`. Text inputs no longer force a physical alignment. About 200 call sites of
`getDirectionalRow()` were not individually reviewed; directional icons are still to be audited.

## 3a. Safe areas: pad only what navigator chrome does not cover (F-56, MOB-P02-004/005) - unit, device

`AppScreen` used to pad all four safe-area edges. Under a visible navigator header the top edge was applied a
second time, and above the bottom tab bar the bottom edge left an empty band. `AppScreen` now reads
`HeaderHeightContext` and `BottomTabBarHeightContext` and pads the top edge only when no header is above it and
the bottom edge only when no tab bar is below it; side edges always apply and an explicit `edges` prop still wins.
`@react-navigation/elements` is now declared as a direct dependency (it was already installed through
bottom-tabs and native-stack, so there is one shared copy and the contexts match - checked with `npm ls`).
`AppShell` no longer wraps its content in a second entrance animation.

Device result (same account, same screens): the first card on Home starts at y=338 instead of y=465 (about 48 dp higher), and Home and Library content now runs down to the tab bar instead of stopping about 65 px above it (`evidence/22`, `evidence/23` against `17`, `18`).

## 4. Colour and contrast (MOB-P02-003) - unit

Measured WCAG ratios before the change (light theme): `text.muted` 3.0:1 on card and 2.9:1 on background,
`text.disabled` 1.8:1, Kholasa accent 2.9:1. Dark and fire passed. Changes, all in the light theme only:

| Token | Before | After | Ratio on card (white) |
|---|---|---|---|
| `text.secondary` | `#6B7280` | `#4B5565` | 7.5:1 |
| `text.muted` | `#8A95A8` | `#5B6577` | 5.9:1 (5.3:1 on `surface.muted`) |
| `text.disabled` | `#AEB9CC` | `#7C879B` | 3.3:1 on `surface.muted` (disabled text is exempt from AA) |
| `characters.kholasa` | `#EF6AA5` | `#D6417F` | 4.3:1 |

`src/theme/__tests__/themeContrast.test.ts` now fails if any of the three themes drops below 4.5:1 for
primary/secondary/muted text on background, card and muted surfaces, below 4.5:1 for button labels, or below
3:1 for character accents.

Brand accents stay as they are (gold `#E2A72E` is 2.1:1 on white and is **not** used for text). Tinted chips
(`AppBadge`) keep their hue but their label colour is now computed with `ensureContrast` so it reaches 4.5:1 on
its own background; solid chips pick the more readable of white and near-black. Known gaps, not fixed here:
form-field and card hairline borders are below 3:1 in all themes (decorative or paired with a label today), and
the gold progress fill has not been checked against its track.

Hard-coded colours removed: danger pressed state (now a darkened token), offline banner (now
`text.primary`/`text.inverse`, readable in all themes), character placeholder tints (now derived from the
accent, which also fixes the light pastel box in the dark and fire themes), error-boundary background.

## 5. Themes and device appearance (MOB-P02-003) - unit

The theme preference has a new value, `system`. New installs default to it and follow the device's light/dark
setting live. An explicit choice (light, dark, fire) is never overridden. Stored v0 settings kept `mode` even
when it was only the install-time default, so they are migrated to an explicit preference: an upgrade never
changes what a student sees. Settings shows a fourth chip, "تلقائي" (one word on purpose, see F-55 below). Device result: on a fresh install the app switched to the dark theme live when the emulator's night mode was turned on, without restarting (`evidence/25`).

## 6. Typography (MOB-P02-007, partly) - unit

Letter spacing is 0 for every text variant: any tracking breaks Arabic letter joining, and `tight`/`wide`
were removed. A test enforces a line height of at least 1.3x the font size. The plan's per-variant
`maxFontSizeMultiplier` caps were **not** adopted: nothing demonstrated that a specific control needs one, and
the product requirement is that enlarged text lays out flexibly.

**Text is clipped on Android (F-55, device).** Content-sized Arabic labels lose their second word: the login field label shows "كلمة" instead of "كلمة المرور" (`evidence/21`), the first theme chip showed "حسب" for "حسب الجهاز" (`evidence/24`), and two full-width buttons on source details wrapped "معالجة المصدر" and "حذف المصدر" onto two lines (`evidence/20`). The accessibility tree reports the full text with a box about 10-15% narrower than the text needs, so the box is measured too small for the glyphs that are drawn. All affected labels are medium or semi-bold weights of the platform font; the bundled typeface decision below is the intended fix because it gives the measurer and the renderer the same font. The new chip label was shortened to one word so the feature does not ship visibly clipped; the underlying defect is not fixed.

**Typeface (D-04): IBM Plex Sans Arabic, bundled (commit `0b139a7`).** Four files (Regular, Medium, SemiBold,
Bold; 236-247 KB each, about 970 KB in total) were downloaded with the owner's approval from the `google/fonts`
repository (`ofl/ibmplexsansarabic`) into `assets/fonts/`, together with its SIL Open Font License 1.1 text
(`OFL-IBMPlexSansArabic.txt`). Each weight is its own font family registered in `src/config/fonts.ts`, and `AppText`
sets `fontWeight: "normal"` on top of the family so Android never synthesises a bold on a bold file. Device result:
the login, Home and Account screens render in the new face with correct shaping and diacritics
(`evidence/26`-`28`). Not checked: Arabic numerals and Arabic/Latin mixes beyond the file names and dates already
on screen, and how the face looks in the dark and fire themes.

**The font did not fix F-55.** The bundled face was the first thing tried, on the guess that the measure and the
renderer were using different fonts. They were not: with the font in place the login label is still "كلمة"
(`evidence/26`). Six more single-variable experiments followed, each built only in a throwaway copy and run on the
same screens (login label, "رفع مصدر" button and link, source-details buttons). None of them changed the result:

| Variable changed (throwaway build only) | Result |
|---|---|
| Entrance animation (`FadeInView`) replaced by a plain `View` | still wraps (`evidence/29`) |
| `writingDirection: "rtl"` removed from `AppText` | still clipped |
| `textBreakStrategy="simple"` and `android_hyphenationFrequency="none"` | still clipped |
| Every `AppText` forced to the Regular family | still clipped (the box got narrower, as expected) |
| `lineHeight` and `letterSpacing` removed from `AppText` | still clipped |

What is established: the accessibility tree gives the right text and a box about as wide as the whole string, but the
second word is not drawn (a one-line box) or wraps to a second line (a two-line box). It mostly affects labels whose width
comes from their own content (beside icons, buttons that are not full width), but the header-menu entry "رفع مصدر" also
wraps inside a full-width row (`evidence/32`), so container width is not the whole story. The words are separated by
plain spaces (U+0020), checked in the source.
What is not established: the cause. The next things to try are the same screens on a physical device and on another
Android version, to separate an emulator or Android 15 problem from a React Native 0.81 new-architecture text
measuring problem, and a reproduction with a bare `Text` in a row in a scratch app. Until then the defect is open and
the one-word theme chip is a workaround, not a fix.

## 2h. F-55 mitigation for labels and buttons (1.1.1, `db1b3db`)

New evidence on the login screen: the label's accessibility node had the full text and width (153 px), but only the first
word was drawn and the view stayed one line high, so the text box was laid out narrower than the text and the second word
wrapped onto a clipped line. Omitting `letterSpacing: 0` did not change it (screenshot 71). Making the label span the
field (a direct column child, asterisk as nested text) and letting the button label fill and center in its button did:
every label on login and registration showed whole (screenshots 72, 73). This is a mitigation of the symptom for these two
components, not a proven root cause. Other content-sized text, notably the header-menu rows ("رفع مصدر") and badges, was not
changed and may still show F-55 (see QA run 14).
