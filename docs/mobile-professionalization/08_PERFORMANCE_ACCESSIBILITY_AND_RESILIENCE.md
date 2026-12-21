# Phase 08: Performance, accessibility and resilience

Part of the [mobile professionalization plan](README.md). Shared references: [acceptance matrix](ACCEPTANCE_AND_TEST_MATRIX.md), [migration map](DESIGN_COMPONENT_MIGRATION_MAP.md), [decisions](DEPENDENCIES_AND_DECISIONS.md).

Status of every task: **PLANNED**. No performance number in this document was measured. Every threshold is a **proposed** target, and every one needs a baseline measurement first.

## 1. Objective and learner benefit

The app should open quickly on a mid-range phone, scroll smoothly through long lists, survive a bad connection and a killed process, and be usable by someone with a screen reader or large text. This phase hardens what the earlier phases build; it adds no features.

## 2. Current behaviour

| Area | State | Evidence | Class |
|---|---|---|---|
| Lists | Most lists are `ScrollView` + `.map` inside `FadeInView` with index-based delays; only recommendations, summaries and transcriptions use `FlatList` | sources, projects, plans, quizzes, tasks screens | code-supported |
| Reconnect and foreground | TanStack Query's `onlineManager` and `focusManager` are not wired to NetInfo/AppState; `refetchOnWindowFocus: false`; staleTime 30 s | `services/queryClient.ts` | code-supported |
| Offline | Global banner exists; no cached-content strategy; no persisted query cache | `OfflineBanner.tsx`; `App.tsx:41` | code-supported |
| Startup | Fonts, onboarding flag, session restore, profile and subjects run in sequence; the splash holds until done | `useAppBootstrap.ts:33-77` | code-supported |
| Search | Projects and plans fire one request per keystroke | `ProjectsScreen.tsx:44`; `StudyPlansScreen.tsx:49` | code-supported |
| Images and motion | Character art 60–220 dp, loaded eagerly; entrance animation runs twice per shell; reduced motion respected | `CharacterHeroCard.tsx`; `AppShell.tsx` | code-supported |
| Native weight | `lottie-react-native` is installed but never used | `package.json:50` | code-supported |
| Accessibility | Labels on header buttons and the character bar; 0 `maxFontSizeMultiplier`; swatches share one label; selected state on the wrong element; touch targets of 40 dp on swatches and 44 dp on icon buttons; the timer's announcements unspecified | [migration map](DESIGN_COMPONENT_MIGRATION_MAP.md); audit F-22, F-23 | code-supported |
| Observability | A provider-neutral reporter, off by default, with sensitive-attribute scrubbing | `services/observability/setup.ts` | code-supported |
| Process death | Tokens and active AI job ids survive; quiz drafts do not (Phase 06); upload state does not | `tokenStorage.ts`; `activeAIJobsStorage.ts` | code-supported |
| Landscape | Portrait only (`app.json`) | `app.json` | code-supported |
| Measurements | None exist: no startup, frame or memory baselines | – | – |

## 3. Target behaviour

### Proposed targets

These are **proposed thresholds**. Adopt or change them after the baseline in MOB-P08-001. Test device class: a mid-range Android 13 phone (about 4 GB RAM) and the low-end class from [Phase 09](09_DEVICE_QA_AND_RELEASE_READINESS.md#device-matrix-proposed-minimum).

| Metric | Proposed target | Method |
|---|---|---|
| Cold start to first interactive Home (cached session, good network) | ≤ 3 s on the mid-range device | Maestro timestamps or `adb shell am start -W`, median of 10 runs |
| Warm start | ≤ 1.5 s | same |
| List scroll (50 items) | no dropped-frame bursts > 5 % in a 10 s fling | Android `gfxinfo` |
| JS bundle size | track; set a ceiling from the baseline + 10 % | `expo export` output size |
| Memory after a 10-minute session | no unbounded growth: within 20 % of the 2-minute reading | `dumpsys meminfo` |
| Network calls on Home load | no duplicate request for the same key | React Query devtools log or request capture |
| Text scale | usable at 1.3 on 360 dp; reachable primary actions at 1.6 | visual protocol ([02](02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md#visual-qa-protocol)) |

### Behaviour

- **Before:** the student reconnects after a tunnel and the screens still show old errors until they pull to refresh.
  **After:** on reconnect and on return to foreground, active queries refetch, within a small rate limit.
- **Before:** the app is killed mid-upload and mid-quiz and comes back with no trace.
  **After:** the quiz draft survives (Phase 06), the upload shows "توقّف الرفع" (Phase 04), and active AI jobs are tracked again (Phase 05).
- **Before:** TalkBack reads a row of colour swatches as the same label four times.
  **After:** each option has its own name and selected state.

### Resilience rules

1. **Network failure is not data loss.** Never clear cached data on a failed refetch.
2. **Retry policy** (one table, in code): GET/HEAD/OPTIONS once; mutations never automatically; uploads never automatically; AI polling per Phase 05.
3. **Process death**: any in-progress user input worth keeping has a draft. List them: quiz answers, upload form, profile edit, support message.
4. **Persisted cache (optional, decide after the baseline)**: persist only non-sensitive list data for the offline banner case, keyed by user, cleared on logout.

## 4. Scope

In scope:
- query lifecycle wiring
- list virtualization
- startup sequencing
- debouncing
- accessibility semantics and text scaling
- offline and restart behaviour
- observability and privacy
- bundle weight
- measurement

Out of scope:
- features
- landscape
- tablet layouts (no tablet support is declared)
- iOS-specific work

## 5. Entry prerequisites

Phases 02, 03, 04 and 06 have landed the RTL fix, data layer and drafts. Measuring a broken app is meaningless. A mid-range test device, or at least the emulator profile, for baselines. D-07 for MOB-P08-008.

## 6. Tasks

| ID | Task | Effort |
|---|---|---|
| MOB-P08-001 | **Baseline.** Record cold/warm start, scroll, memory and bundle size on the test devices, with the commit and device. Store them in `docs/release/evidence/<version>/perf/` and set the final thresholds from them | S |
| MOB-P08-002 | Virtualize lists: convert `ScrollView` + `.map` lists to `FlatList`/`FlashList` equivalents (use `FlatList`; adding a new list library needs a demonstrated need). Remove staggered fade-in beyond the first screenful | M |
| MOB-P08-003 | Debounce search (300 ms) with a shared `useDebouncedValue` (it exists in `src/hooks`) in Projects, Plans, Sources and Quizzes | S |
| MOB-P08-004 | Wire `onlineManager` to NetInfo and `focusManager` to AppState; refetch active stale queries on reconnect and foreground with a minimum interval; keep `refetchOnWindowFocus: false` for the web-style event | S |
| MOB-P08-005 | Startup: run the onboarding flag read, font load and session restore in parallel; show the splash only until the first of "session known + fonts ready"; defer profile/subjects checks behind the Home skeleton when a cached identity exists (with MOB-P03-004) | M |
| MOB-P08-006 | Accessibility pass: per-option labels and selected state; roles on every Pressable; 48 dp targets; `maxFontSizeMultiplier`; focus order; heading roles on screen titles; live regions for toasts, status and save feedback; TalkBack walkthrough of the 12 QA screens on a device | M |
| MOB-P08-007 | Draft inventory and storage: one `drafts` module with per-user keys and a single `clearAllDrafts()` called by session cleanup; cover quiz, upload form, profile edit and support message | S |
| MOB-P08-008 | Observability: enable the reporter with the approved provider (D-07); scrub emails, tokens, source text and answers; add breadcrumbs for navigation and API codes (not bodies); an opt-out switch in Settings if the privacy review requires it | M |
| MOB-P08-009 | Image weight: check asset sizes (the character images); downscale oversized assets; lazy-load character art below the fold | S |
| MOB-P08-010 | Remove `lottie-react-native` and any other unused native dependency (check with a dependency scan); needs a new binary, so it ships with the next native build, not as an OTA update | S |
| MOB-P08-011 | Resilience tests (below) as automated Jest tests where possible and Maestro flows where not | M |

## 7. Affected modules

- **Existing:**
  - `src/services/queryClient.ts`
  - `src/hooks/useAppBootstrap.ts`
  - list screens across `src/features/*`
  - `src/components/ui/*` and `src/components/forms/*`
  - `src/services/observability/*`
  - `package.json`
- **Proposed:** `src/services/drafts.ts`; `src/services/queryLifecycle.ts`.

## 8. UI and copy

| Situation | Arabic copy |
|---|---|
| Reconnected | toast: "عاد الاتصال" |
| Cached content | banner: "أنت غير متصل. نعرض آخر نسخة محفوظة." |
| Draft restored | "استعدنا إجابتك غير المحفوظة." |
| Background-interrupted upload | "توقّف الرفع. أعد المحاولة." |

Screen-reader: screen titles have `accessibilityRole="header"`; list items read as one unit ("خطة مراجعة الفيزياء، ٥ من ١٢ مهمة مكتملة").

## 9. Contracts

None. Backend: only if D-07's provider needs a server-side forwarder, which is not assumed.

## 10. Tests mapped to tasks

| Task | Verification |
|---|---|
| P08-001 | A committed baseline report (MOB-AT-080) |
| P08-002 | Jest render test of a 200-item list renders only the window; gfxinfo before/after (MOB-AT-081) |
| P08-003 | Unit: one request per 300 ms burst (MOB-AT-082) |
| P08-004 | Unit: offline → online triggers one refetch of active stale queries; foreground refetch respects the minimum interval (MOB-AT-083) |
| P08-006 | TalkBack checklist per screen; unit tests for labels, roles and selected states (MOB-AT-084) |
| P08-007/011 | Process death: Maestro flow kills and relaunches during a quiz, an upload form and a support message (MOB-AT-085) |
| P08-008 | A scrubbed test event arrives from a staging build (MOB-AT-086) |

## 11. Acceptance criteria

- **Given** the baseline thresholds from P08-001, **when** the final candidate is measured, **then** it meets or beats them on the test devices.
- **Given** a list of 200 items, **then** only a window is mounted and scrolling remains smooth.
- **Given** an offline period, **when** connectivity returns, **then** visible screens refresh without a manual pull.
- **Given** TalkBack and font scale 1.3, **when** the 12 QA screens are walked, **then** each control has a distinct name and role and no primary action is unreachable.

## 12. Risks, rollout and rollback

- Virtualized lists change layout, scroll position and animation. Convert one list per commit.
- Aggressive refetch on foreground can hammer the API: apply a minimum interval and only active queries.
- Persisted caches can leak data across users: key by user and clear on logout, or skip persistence.
- Rollback: per commit; the query lifecycle wiring is one module.

## 13. Effort and dependencies

M, about 2 weeks. P08-001 first, once Phase 02/03 are in. P08-006 repeats at the end of the programme. Confidence: medium; the thresholds come after the baseline.

## 14. Exit gate

- [ ] Baseline recorded; thresholds adopted (planned)
- [ ] Lists virtualized; search debounced (planned)
- [ ] Reconnect and foreground refetch verified (planned)
- [ ] TalkBack pass on the 12 screens documented (planned)
- [ ] Process-death flows verified (planned)

## 15. Handoff prompt

> Implement Phase 08 from `docs/mobile-professionalization/08_PERFORMANCE_ACCESSIBILITY_AND_RESILIENCE.md` in `D:\baraaq\code\current\Baraq-App`. Take the MOB-P08-001 baseline before changing anything, and never report a performance claim without a recorded measurement and device. Do not add a list or state library. Convert one list per commit; keep typecheck, lint and Jest green.
