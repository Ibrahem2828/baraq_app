# Implementation status

Branch `impl/mobile-ui-20261216`, cut from `docs/mobile-plan-20261215` (`1e18b8d`), which contains the Phase 0 session fix (`9456694`). Started 2026-12-16. Task IDs and findings are those of the [audit](../00_CURRENT_STATE_AUDIT.md) and [backlog](../PRIORITIZED_BACKLOG.md).

## Baseline (before any change, branch tip `1e18b8d`)

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm test` | 37 suites / 148 tests pass |
| `npm run test:release-config` | 5 / 5 pass |
| `npm run security:scan` | pass |

## Completed and verified at unit level

| Commit | Finding / tasks | What changed | Verification |
|---|---|---|---|
| `dfafb2c` | F-01, MOB-P03-001/002/003 | `unwrapPage` keeps `meta` from the backend envelope; every paginated list API uses it; malformed list responses throw instead of becoming empty lists | `src/services/api/__tests__/listContract.test.ts` is built from the backend renderer's shape. It failed 9/9 before the change and passes 9/9 after |
| `f9f798d` | F-03, MOB-P04-001 | Upload declares `multipart/form-data`, has no 20 s timeout, accepts `onProgress` and `signal` | `src/features/sources/api/__tests__/uploadTransport.test.ts` uses the real `apiClient` with a capturing adapter. It shows that FormData is serialized to JSON on the default header (the bug) and stays FormData after the fix |
| `94ed701` | – | Lint rule in the new tests | – |
| `519b134` | MOB-P01-006 | Home rebuilt in the plan's priority order (new vs returning student, today's tasks with done/skip, continue, Rasheed advice, quick links); stat cards, hero and English badge removed | `homeState.test.ts` (6 tests); emulator run 8 |
| `4c82917` | MOB-P01-003 (part), 004, 005, 008, 009 (part) | `navigateToTab`, five duplicate stack routes removed, Khota/Fahes/CharactersHub screens retired, slim header menu, tab Back, replace-on-result | typecheck, lint, Jest 49 suites / 221 tests; emulator run for tabs, Back and the header menu (not for replace-on-result) |
| `5cf3eb2` | MOB-P07-003, 004, 009 (part), 005 (part), 007 (part), 008 (part) | Account tab with identity and groups; subscription units and one scroll; usage refreshes after a job; support labels, close confirmation and one error display; notifications always open; About without "MVP Beta"; no placeholder legal date; version in the app | unit (new tests) and device (run 13, Account tab and subscription only) |
| `149e3cd` + the task-count fix | MOB-P06-006 (part), 007 (part), 009 (part), 010, F-71, F-70 | Plans tab shows today and the plans first; week screen with readable dates and all tasks; "متخطاة" wording; plan details without developer text or the dead button; today's plan cached per date; plan form with readable dates, Arabic digits and duration buttons | unit (new tests) and device (run 12) |
| `784571a` | F-64, F-65, F-62, MOB-P06-001/003/004 | Start no longer crashes the solve screen; submit sends only answered questions after a confirmation, one at a time; start is disabled with a reason for draft/archived/empty quizzes; result review lists mistakes first and offers a retake | unit (new tests mutation-checked) and device (run 11) |
| `b6d22f4` | F-66 | Score reads "1 من 4" (was reordered to "4.00 / 1.00"); compact result header; the solve screen's "saved" line no longer moves the buttons | unit and device (run 11) |
| `f971378` | F-61, F-59 | Character hero is an 88 dp picture beside the name; compact success confirmation is one small card; quiz status shown in Arabic | unit (3 tests) and device (run 10) |
| `21798eb`, `bdeb804` | MOB-P01-007 | One AI task form for Fahes, Khota and Rasheed (`AITaskForm`), opened from Home, the quiz and plan lists, a source and a folder; scope rules follow the backend; manual forms no longer offer the AI generation type | unit (17 + 6 tests) and device (run 9) |
| `3dc68f8` | F-60 | Manual quiz and plan forms send the student's project (they returned 400 before); the task form uses the real error colour token | unit (2 tests, mutation-checked) and device (run 9) |
| `0b139a7` | MOB-P02-007 (typeface, D-04) | IBM Plex Sans Arabic bundled in four weights with its OFL text; one family per weight; test that every weight is registered | does **not** fix F-55 (see QA_AND_VISUAL_EVIDENCE) |
| `1e43f05` | F-56, MOB-P02-003/004/005 (part), MOB-P02-007 (letter spacing) | WCAG-checked light tokens and contrast helpers, `system` theme preference with migration, token colours instead of hard-coded ones, context-aware safe-area edges, single shell animation, zero letter spacing | 28 new unit tests; emulator run in [QA_AND_VISUAL_EVIDENCE.md](QA_AND_VISUAL_EVIDENCE.md) |
| `ffde8b9` | F-06, MOB-P01-001 | Global `CharacterBottomBar` removed with its overlay, padding, `showCharacterBar` prop (6 call sites) and the unused `characterRouteByAppRoute` map | `AppShell.test.tsx`; emulator before/after on Home, Library, upload form and source details, see [QA_AND_VISUAL_EVIDENCE.md](QA_AND_VISUAL_EVIDENCE.md) |
| `eacc1cf` | F-51, D-03, MOB-P04-003 | `ensureProjectForSubject()` finds or creates the student's project before a folder or upload; folder creation and the upload form use it; the multipart body carries `project` | 6 helper tests + 1 transport test; emulator run with a student who had no project, see [QA_AND_VISUAL_EVIDENCE.md](QA_AND_VISUAL_EVIDENCE.md) |
| `9651977` | F-02, MOB-P02-002 | Direction helpers in `src/config/rtl.ts` are logical (row, auto, paddingStart/End, Start/End radii); native RTL does the mirroring; text inputs drop the forced physical right alignment | `src/config/__tests__/rtl.test.ts`; emulator before/after on login and Home, see [QA_AND_VISUAL_EVIDENCE.md](QA_AND_VISUAL_EVIDENCE.md) |

After these commits: typecheck pass, lint pass (0 warnings), Jest 64 suites / 276 tests pass.

## Verified on an emulator (2026-12-16)

See [QA_AND_VISUAL_EVIDENCE.md](QA_AND_VISUAL_EVIDENCE.md). Sign-in, returning launch and a real source upload work on the Android 15 emulator against a local backend: Home loads after login (F-01 fix), and an uploaded PDF is stored with an identical SHA-256 (F-03 fix). The run also found that **uploads are blocked for students without a project** (F-51): a product and backend dependency, not a transport bug.

## Not verified (state plainly)

- **The old build on a device.** F-01 and F-03 failing before the fix is shown by unit tests only; the pre-fix build was not run on the emulator.
- **Physical device, staging API, signed build.** Not used.
- **Not started:** UI-facing changes (RTL, shell, typography, tokens, navigation, Home, Library, AI forms, quizzes, plans, account), the upload progress/cancel UI, and all screenshots.

## Runtime availability

Emulator and local build both worked on 2026-12-16; the recipe is in [HANDOFF.md](HANDOFF.md).

## Files in this folder

[SCREEN_ACCEPTANCE_MATRIX.md](SCREEN_ACCEPTANCE_MATRIX.md) lists every registered route with its device and unit status; no screen is marked accepted yet.

## Files still to create here

None of the five files the plan asks for is missing any more; their content grows with each batch. See [HANDOFF.md](HANDOFF.md).
