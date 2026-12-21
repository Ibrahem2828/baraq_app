# Dependencies and decisions

Part of the [mobile professionalization plan](README.md). It lists the decisions that only the owner can take, and the external dependencies the phases wait on. Backend dependencies `B-xx` are detailed in the [API matrix](FEATURE_AND_API_MATRIX.md#backend-dependencies).

Every decision is **OPEN** unless marked otherwise. Where the plan recommends an option, the recommendation is labelled as such. It is not the decision.

## Decisions

### D-01 Which Android app students receive

- **Context:** students currently download a Capacitor build of the student web from `baraqapp.com/download`. It is `com.baraq.app`, versionCode 10000, signed with the web repo's release key. The owner decided on 2026-10-27 not to use Google Play. The Expo app uses the same package name, versionCode 2 and EAS-managed credentials. The QA record says "Expo was selected at `3aa904b`", but no Expo build has ever been distributed (F-04). These facts are historical; MOB-P09-001 re-verifies them.
- **Options:**
  1. Expo replaces Capacitor. The Expo build must be signed with the existing release key, and its versionCode must be above the live one, or installed students cannot upgrade.
  2. Capacitor stays the Android app; Expo is paused.
  3. Both, under different package names. This means two apps to support, and students choose.
- **Recommendation:** option 1, but only after Phases 03 and 05 pass and the L3–L5 evidence in Phase 09 exists. Until then option 2 is the de facto state.
- **Blocks:** MOB-P09-002 and any public Expo build.

### D-02 Character scope of the next student release

- **Context:** `MOBILE_V1_CHARACTER_KEYS = ["rasheed","fahes","khota"]` (`src/config/featureFlags.ts:14`). Kholasa and Sada are deliberately off, and their routes are unregistered.
- **Recommendation:** keep that scope. Re-evaluate Kholasa/Sada only through the readiness gate in [Phase 05](05_AI_CHARACTERS_AND_JOB_LIFECYCLE.md#gated-backlog-kholasa-and-sada).
- **Blocks:** MOB-P05-010 only.

### D-03 Project context for students

- **DECIDED 2026-12-16 (owner): the app finds or creates the project.** Before the first folder or upload the app looks for the student's active project for the chosen subject, reuses it, or creates one named after the subject (a subject-less upload uses one general project, "مساحتي العامة"). No backend change and no server deploy. Implemented at `eacc1cf` (`ensureProjectForSubject`), verified on the emulator against a local backend. The option list below is the original context. The explicit switcher and the AI-job `project` field (MOB-P04-004, MOB-P05-003) are still open.

- **Context:** projects exist on the server and in a mobile screen reachable only from Settings. Sources, quizzes, plans and AI jobs never carry a project (F-25). The backend requires `project` for AI jobs unless it can inherit one (B-04).
- **Options:**
  1. A per-student default project, created server-side and invisible in the UI.
  2. An explicit "current subject/project" switcher in the header.
  3. Projects as an advanced feature in the Library.
- **Recommendation:** option 1 for V1.1, with option 3 as the only visible entry. Students think in **subjects**, not projects ([01](01_PRODUCT_NAVIGATION_AND_SCOPE.md#project-and-source-context)).
- **Blocks:** MOB-P04-004, the `project` field in MOB-P05-003.

### D-04 Arabic typeface

- **Recommendation:** bundle IBM Plex Sans Arabic or Noto Sans Arabic, both under the SIL Open Font License (confirm the licence before bundling), with regular, medium and bold weights.
- **Owner:** design. **Blocks:** MOB-P02-007.

### D-05 Direct quiz and plan creation versus AI creation

- **Context:** `QuizCreate` and `StudyPlanCreate` POST directly with `generation_type` "manual" or "ai", with no source. Fahes, Khota and Rasheed create through AI jobs from a source (F-15).
- **Options:**
  1. Keep both.
  2. AI creation from sources only, plus manual plan creation.
  3. Remove the direct quiz form.
- **Recommendation:** option 2.
  - A manual plan is useful offline-free planning.
  - A manual quiz without question authoring produces an empty quiz.
  - What direct `generation_type: "ai"` does without a source must be confirmed with the backend before it is offered.
- **Blocks:** MOB-P06-005, MOB-P06-009.

### D-06 Staging environment

- **Context:** QA has always stopped at sign-in. `preview` builds are documented to point at production under `PRODUCTION_INTERNAL_TEST_APPROVED`.
- **Need:** an HTTPS staging API with its own database, AI provider budget caps, synthetic seed accounts and an OTP inbox (MOB-P09-003/004).
- **Owner:** backend/operations. **Blocks:** Phase 09 L3/L4, every runtime confirmation in the [audit](00_CURRENT_STATE_AUDIT.md#9-open-runtime-questions).
- **Fallback:** a local backend at the live revision with synthetic data, the same approach used for the dashboard release. It is suitable for contract and journey tests, but not for device network conditions.

### D-07 Crash and error monitoring provider

- **Context:** a provider-neutral reporter exists and is off (`src/services/observability/setup.ts`).
- **Decision needed:** the provider and its data region, after a privacy review against `docs/release/PRIVACY_DATA_INVENTORY.md`.
- **Blocks:** MOB-P09-010, MOB-P08-008.

### D-08 iOS in scope?

- **Context:** a bundle ID is declared, but there is no Apple account, signing or TestFlight.
- **Recommendation:** out of scope until Android passes Phase 09.
- **Blocks:** MOB-P09-012.

### D-09 Mobile repository remote

- **Status: RESOLVED 2026-12-16.** The owner created `https://github.com/Ibrahem2828/baraq_app.git`. `mobile/android-release-20261206` (`3aa904b`) and `fix/phase0-20261214` (`9456694`) were pushed and match the local branches. The notes below describe the situation before that.

- **Context:** the Expo repository has **no Git remote configured**. Its release branch and the Phase 0 fix branch exist only on this disk. EAS `requireCommit: true` needs commits but not a remote. Code review and backup do need one.
- **Recommendation:** create a private remote and push the existing branches before Phase 01 starts.
- **Owner:** owner. **Blocks:** nothing technically; it is a risk to every phase.

### N-1 … N-3 Navigation decisions

These are recorded in [Phase 01](01_PRODUCT_NAVIGATION_AND_SCOPE.md#decisions) because they are product-structure decisions that this plan recommends with evidence. The owner can still overrule them.

## External dependencies

| ID | Dependency | Owner | Needed by |
|---|---|---|---|
| B-01 … B-07 | Backend changes | backend | see [API matrix](FEATURE_AND_API_MATRIX.md#backend-dependencies) |
| X-01 | Staging API + accounts (D-06) | operations | Phases 03 (runtime check), 05, 06, 09 |
| X-02 | Same-key signing access for the Android release key (D-01) | owner | MOB-P09-002 |
| X-03 | Legal text with real dates and a data-retention statement | owner/legal | MOB-P07-007 |
| X-04 | Physical Android devices (two classes) | QA | MOB-P09-006 |
| X-05 | Production capabilities check with an authorized test account | owner | MOB-P05-008 |

## Phase dependency graph

```mermaid
graph LR
  P00[00 Audit] --> P03[03 Auth & API]
  P00 --> P02[02 Design system]
  P03 --> P04[04 Library]
  P03 --> P05[05 AI jobs]
  P03 --> P06[06 Learning]
  P02 --> P01[01 Navigation]
  P01 --> P05
  P01 --> P06
  P03 --> P07[07 Account]
  P04 --> P05
  P05 --> P08[08 Perf & a11y]
  P06 --> P08
  P07 --> P08
  P08 --> P09[09 Device QA & release]
  P03 --> P09
```

Phase 01 is listed first for reading order. Its implementation starts after the Phase 02 RTL fix and the Phase 03 data fix, so that navigation is judged on screens that render correctly ([backlog](PRIORITIZED_BACKLOG.md)).
