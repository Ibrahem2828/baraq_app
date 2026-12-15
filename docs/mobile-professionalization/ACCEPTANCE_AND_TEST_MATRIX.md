# Acceptance and test matrix

Part of the [mobile professionalization plan](README.md). Every acceptance test `MOB-AT-xxx` named in a phase file is defined here once. Nothing in this matrix has been executed: **every row's status is PLANNED**, except the baseline diagnostics listed in the first table, which were run on 2026-12-15.

## Baseline diagnostics (executed 2026-12-15, HEAD `9456694`)

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm test` | 37 suites / 148 tests pass |
| `npm run test:release-config` | 5 / 5 pass |
| `npm run security:scan` | pass |
| `release:validate` (production env) | pass |

These checks do not exercise the real list response shape (see [audit §6](00_CURRENT_STATE_AUDIT.md#6-diagnostics-run-for-this-plan)).

## Evidence levels

| Level | Meaning |
|---|---|
| L0 | Unit/Jest or static check |
| L1 | JS export compiles |
| L2 | Emulator, offline |
| L3 | Emulator against a local or staging API with synthetic data |
| L4 | Physical device against staging |
| L5 | Signed artifact verified and upgrade-tested |
| L6 | Store or channel approval |

A row's **Level** is the minimum level at which it counts as passed. A lower-level pass never satisfies a higher-level requirement.

## Test matrix

| ID | Verifies | Task(s) | Method | Level | Status |
|---|---|---|---|---|---|
| MOB-AT-010 | AppShell renders no character bar; bottom padding = safe-area only | P01-001, -002 | Jest | L0 | PLANNED |
| MOB-AT-011 | Back from a tab detail returns to the same tab root | P01-003, -008 | Maestro | L3 | PLANNED |
| MOB-AT-012 | Quiz result → "عرض الاختبارات" lands on the Quizzes tab with the tab bar | P01-005 | Maestro | L3 | PLANNED |
| MOB-AT-013 | Home layouts (new/returning) at 360×640 and 412×915 | P01-006 | Screenshots | L2 | PLANNED |
| MOB-AT-020 | RTL helpers + visual comparison before/after | P02-002 | Jest + screenshots | L0, L2 | PLANNED |
| MOB-AT-021 | No clipping at font scale 1.6 on the 12 QA screens | P02-007 | Screenshots | L2 | PLANNED |
| MOB-AT-022 | No server text/JSON/dev strings in learner UI (code + CI grep) | P02-010, -013 | Jest + grep | L0 | PLANNED |
| MOB-AT-023 | Choice chips expose role and selected state | P02-012 | Jest + TalkBack | L0, L4 | PLANNED |
| MOB-AT-030 | Real `{success,data,meta}` list shape parsed everywhere; **fails on `9456694` first** | P03-001, -002 | Jest contract test | L0 | PLANNED |
| MOB-AT-031 | Error and success fixtures round-trip to `AppError` | P03-003 | Jest | L0 | PLANNED |
| MOB-AT-032 | Offline launch with valid tokens keeps the session | P03-004 | Jest + emulator | L0, L2 | PLANNED |
| MOB-AT-033 | Finishing setup resets to tabs without the splash | P03-005 | Jest | L0 | PLANNED |
| MOB-AT-034 | Seeded student signs in and reaches Home against a local backend | P03-001…003 | Maestro/Jest integration | L3 | PLANNED |
| MOB-AT-040 | Uploaded file size equals local size; request is `multipart/form-data` | P04-001 | Integration, local backend | L3 | PLANNED |
| MOB-AT-041 | Upload progress and cancel | P04-002 | Jest | L0 | PLANNED |
| MOB-AT-042 | Source status polling stops on terminal/blur | P04-003 | Jest fake timers | L0 | PLANNED |
| MOB-AT-043 | Library pagination; one section's error doesn't hide the other | P04-006 | Jest | L0 | PLANNED |
| MOB-AT-044 | Source picker rules (ready-only, max) | P04-008 | Jest | L0 | PLANNED |
| MOB-AT-045 | Throttled upload cancel; background mid-upload | P04-002, -009 | Emulator | L2/L3 | PLANNED |
| MOB-AT-050 | Every backend status/stage value mapped; unknown falls back | P05-001, -002 | Jest | L0 | PLANNED |
| MOB-AT-051 | One job per double-tap; per-code error copy | P05-003 | Jest | L0 | PLANNED |
| MOB-AT-052 | Lifecycle: untrack on 404, pause offline/background, user isolation after logout | P05-005 | Jest fake timers | L0 | PLANNED |
| MOB-AT-053 | Cancel-versus-complete race; retry sends `force` | P05-006 | Jest | L0 | PLANNED |
| MOB-AT-054 | Terminal state invalidates subscription and result queries | P05-007 | Jest | L0 | PLANNED |
| MOB-AT-055 | Create → background → relaunch → open result | P05-003, -005, -009 | Maestro, staging with budget cap | L3/L4 | PLANNED |
| MOB-AT-060 | Attempt start → answer → submit → result against local backend | P06-001 | Integration | L3 | PLANNED |
| MOB-AT-061 | Draft saved, restored, cleared on submit/logout | P06-002 | Jest | L0 | PLANNED |
| MOB-AT-062 | One submit under double-tap and timer race | P06-003 | Jest | L0 | PLANNED |
| MOB-AT-063 | Per-task pending state; day rollover refetch | P06-006, -007 | Jest | L0 | PLANNED |
| MOB-AT-064 | Kill mid-quiz and relaunch; Back during solving | P06-002 | Maestro | L3/L4 | PLANNED |
| MOB-AT-070 | Profile partial-failure message keeps input | P07-001 | Jest | L0 | PLANNED |
| MOB-AT-071 | Notification mark-read failure still navigates | P07-005 | Jest | L0 | PLANNED |
| MOB-AT-072 | Account deletion: wrong password rejected; correct deletes and clears local state | P07-006 | Local backend | L3 | PLANNED |
| MOB-AT-073 | No placeholder text in `src/` | P07-007 | CI grep | L0 | PLANNED |
| MOB-AT-074 | Support errors once; close needs confirmation | P07-009 | Jest | L0 | PLANNED |
| MOB-AT-080 | Performance baseline report committed | P08-001 | Measurement | L2/L4 | PLANNED |
| MOB-AT-081 | Virtualized list window; gfxinfo comparison | P08-002 | Jest + measurement | L0, L4 | PLANNED |
| MOB-AT-082 | Search debounced | P08-003 | Jest | L0 | PLANNED |
| MOB-AT-083 | Reconnect/foreground refetch rules | P08-004 | Jest | L0 | PLANNED |
| MOB-AT-084 | TalkBack walkthrough and semantic unit tests | P08-006 | Manual + Jest | L0, L4 | PLANNED |
| MOB-AT-085 | Process-death flows | P08-007, -011 | Maestro | L3/L4 | PLANNED |
| MOB-AT-086 | Scrubbed monitoring test event | P08-008, P09-010 | Staging build | L3 | PLANNED |
| MOB-AT-090 | Candidate and live APK share a signer; versionCode higher | P09-001, -002 | `apksigner` | L5 | PLANNED |
| MOB-AT-091…097 | Journey flows on emulator and devices: login/restore, upload, Fahes, Khota, Rasheed, job background-resume, logout/switch account, offline recovery | P09-005, -006 | Maestro | L3/L4 | PLANNED |
| MOB-AT-098 | Release manifest matches build metadata; bundle origin is production | P09-007 | Script | L1/L5 | PLANNED |
| MOB-AT-099 | Upgrade-in-place over the previous version | P09-008 | Device | L5 | PLANNED |

## Critical journeys (the Phase 09 gate)

A candidate is releasable only when each journey passes at L4 on two device classes and at L3 on the emulator, with evidence files:

1. First launch → onboarding → register → verify → profile setup → subjects → Home.
2. Kill and relaunch with a valid session → Home (also with airplane mode).
3. Upload a source → ready → select it → create a Fahes quiz → background the app → open the result.
4. Solve the quiz with a short answer; background and kill mid-way; resume; submit once; read the mistakes.
5. Create a Khota plan; complete, skip and reopen a task; the week view shows every task.
6. Rasheed advice with no history, then after one quiz.
7. Logout; sign in as a second user; nothing of the first user is visible.

## Given/When/Then examples (shared)

| Behaviour | Example |
|---|---|
| Outage ≠ logout | Given valid tokens, when refresh returns 503, then the session stays and the request fails with the server-problem copy |
| One submit | Given two quick taps on "اطلب الاختبار", then exactly one job exists |
| Resume | Given an in-progress attempt, when the quiz is reopened, then progress and typed text are restored |
| Right result | Given a completed job with `result_type: quiz`, when "افتح الاختبار" is tapped, then QuizDetails shows that quiz |
| Small screen | Given 360 dp width and font scale 1.3, then each primary action is reachable without horizontal scrolling |
