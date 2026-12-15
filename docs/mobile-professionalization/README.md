# Baraq mobile professionalization plan

An evidence-based, phased plan for the Baraq Expo/React Native student app (`D:\baraaq\code\current\Baraq-App`). It was written on 2026-12-15 at HEAD `9456694` (branch `fix/phase0-20261214`, clean). This is a **planning package**. No product code was changed, nothing was built, deployed, published or submitted, and every task below is **PLANNED**.

## How to use this plan

1. Read the [current-state audit](00_CURRENT_STATE_AUDIT.md). Findings `F-01`…`F-50` are defined there.
2. Settle the owner decisions in [DEPENDENCIES_AND_DECISIONS.md](DEPENDENCIES_AND_DECISIONS.md), most urgently D-01, D-06 and D-09.
3. Implement phases in the order of the [prioritized backlog](PRIORITIZED_BACKLOG.md). Each phase file is self-contained and ends with a handoff prompt for the engineer who implements it.

## The most important diagnosis

The app has very likely never worked for a returning student, and nobody has seen it fail.

- **F-01:** Django wraps every paginated list as `{success, data:[…], meta:{count,next,previous}}`. The mobile response normalizer drops `meta`, and about 20 screens read `.results`, `.count` or `.next` from what is then a bare array. The bootstrap code does the same. Every signed-in student with a complete profile would reach the bootstrap error screen. The 148 passing unit tests mock the old shape, so they cannot notice.
- **F-05:** No logged-in journey has ever run against a real API. Every QA record stops at the sign-in screen.
- **F-02:** Layout is mirrored twice (native forced RTL plus a helper returning `row-reverse`). A historical emulator screenshot shows Arabic labels and headings at the left edge.
- **F-03:** File uploads probably send JSON instead of multipart.
- **F-04:** The Android app students download today is a different build (Capacitor, versionCode 10000). The Expo build cannot update it unless it uses the same signing key and a higher versionCode.
- **F-06/F-07:** A 96 dp character bar floats above the tab bar on every main screen, and tab destinations are also duplicated as stack routes.

## Recommended execution order

1. **Phase 03** data layer: F-01 fix with a contract test that fails first. Also offline start and the no-remount bootstrap.
2. **Phase 02** RTL fix (alone, with before/after screenshots), then font and internal-text clean-up.
3. **Phase 04** upload integrity test and status refresh.
4. **Phase 01** one bottom bar, de-duplicated routes, new Home priorities.
5. **Phase 05** AI status, errors, lifecycle, task form.
6. **Phase 06** quiz answer persistence, safe submit, plan tab.
7. **Phase 07** Account tab, deletion (needs backend B-02), legal text.
8. **Phase 08** performance, accessibility and resilience hardening.
9. **Phase 09** staging, device QA, signing and release evidence, in parallel from the start for everything that needs no code (D-01, D-06, test accounts).

Phase numbers follow topic, not sequence. The reason for the order is in [PRIORITIZED_BACKLOG.md](PRIORITIZED_BACKLOG.md).

## Files

### Phases

| File | Subject |
|---|---|
| [00_CURRENT_STATE_AUDIT.md](00_CURRENT_STATE_AUDIT.md) | Baseline, diagnostics run, findings, reconciled history |
| [01_PRODUCT_NAVIGATION_AND_SCOPE.md](01_PRODUCT_NAVIGATION_AND_SCOPE.md) | One navigation hierarchy, Home priorities, V1 scope |
| [02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md](02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md) | RTL, typography, states, wireframes, visual QA protocol |
| [03_AUTH_BOOTSTRAP_AND_API_RELIABILITY.md](03_AUTH_BOOTSTRAP_AND_API_RELIABILITY.md) | List normalizer, bootstrap, offline, errors, contract test |
| [04_PROJECTS_SOURCES_AND_LIBRARY.md](04_PROJECTS_SOURCES_AND_LIBRARY.md) | Upload, status, library, multi-source picker |
| [05_AI_CHARACTERS_AND_JOB_LIFECYCLE.md](05_AI_CHARACTERS_AND_JOB_LIFECYCLE.md) | Fahes, Khota, Rasheed flows, job lifecycle, gated Kholasa/Sada |
| [06_STUDY_PLANS_QUIZZES_AND_RESULTS.md](06_STUDY_PLANS_QUIZZES_AND_RESULTS.md) | Plans, quiz solving, results, recommendations |
| [07_ACCOUNT_SUPPORT_AND_ORGANIZATIONS.md](07_ACCOUNT_SUPPORT_AND_ORGANIZATIONS.md) | Profile, subscription, notifications, support, deletion |
| [08_PERFORMANCE_ACCESSIBILITY_AND_RESILIENCE.md](08_PERFORMANCE_ACCESSIBILITY_AND_RESILIENCE.md) | Performance targets, accessibility, restart behaviour |
| [09_DEVICE_QA_AND_RELEASE_READINESS.md](09_DEVICE_QA_AND_RELEASE_READINESS.md) | Evidence levels, staging, signing, OTA, rollout |

### Shared references (single source for cross-phase facts)

| File | Contents |
|---|---|
| [SCREEN_AND_ROUTE_MATRIX.md](SCREEN_AND_ROUTE_MATRIX.md) | Every registered route with states, concerns and decision |
| [FEATURE_AND_API_MATRIX.md](FEATURE_AND_API_MATRIX.md) | Endpoints vs backend, AI contract, backend dependencies B-01…B-07 |
| [DESIGN_COMPONENT_MIGRATION_MAP.md](DESIGN_COMPONENT_MIGRATION_MAP.md) | Which component survives; RTL helper migration |
| [DEPENDENCIES_AND_DECISIONS.md](DEPENDENCIES_AND_DECISIONS.md) | Owner decisions D-01…D-09, external dependencies |
| [ACCEPTANCE_AND_TEST_MATRIX.md](ACCEPTANCE_AND_TEST_MATRIX.md) | Tests MOB-AT-xxx, evidence levels, critical journeys |
| [PRIORITIZED_BACKLOG.md](PRIORITIZED_BACKLOG.md) | Ranked work, critical path, smallest coherent release |

## Evidence classes used throughout

- **runtime-verified:** observed by running a command for this plan.
- **code-supported:** read in the source, with file and line.
- **historical:** from dated QA or release records.
- **hypothesis:** the code points to it, but a device or API run is needed.
- **blocked:** needs access this plan did not have.

## What was and was not done

Run on 2026-12-15 on the Windows workstation:
- typecheck, lint, Jest (37 suites / 148 tests), release-config tests (5), secret scan, and production `release:validate`: **all pass**. See [audit §6](00_CURRENT_STATE_AUDIT.md#6-diagnostics-run-for-this-plan).
- Static inspection of all registered routes, the API client, the shared components and the AI job code. It was compared with the Django backend source and the generated mobile contract.

Not run, and therefore not claimed:
- any emulator or device session
- any call to a staging or production API
- `expo-doctor`, `npm audit`, `expo export`
- any EAS build, update or submission (their approval gates were left untouched)

## Package notes

- **Scope kept narrow:** V1 characters stay Rasheed, Fahes and Khota. Kholasa and Sada are gated, not exposed ([Phase 05](05_AI_CHARACTERS_AND_JOB_LIFECYCLE.md#gated-backlog-kholasa-and-sada)). The UI stays Arabic-only with forced RTL.
- **Phase file layout:** the 15-part template is followed in every phase file. Phases 01, 02 and 05 fold "UI states and copy" and "in-scope boundaries" into their target-behaviour section rather than separate headings. Phase 05's section numbering is shorter for that reason.
- **Domain disagreement:** `README.md` (repo root) lists `https://api.barraq.xn--mgbaab0cxheq.tech`, while `eas.json` and `.env.example` use `https://api.baraqapp.com`. The plan treats the latter as correct and schedules the fix (MOB-P03-010).
- **Server work:** none. Server deployment and APK distribution are separate processes and are not part of this plan.
- **Line numbers** refer to `9456694`. Re-check them against the current HEAD before editing.
- **Open risk:** the mobile repository has no Git remote ([D-09](DEPENDENCIES_AND_DECISIONS.md#d-09-mobile-repository-remote)).
