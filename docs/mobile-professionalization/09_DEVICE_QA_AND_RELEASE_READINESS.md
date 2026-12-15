# Phase 09: Device QA and release readiness

Part of the [mobile professionalization plan](README.md). Shared references: [acceptance and test matrix](ACCEPTANCE_AND_TEST_MATRIX.md), [dependencies and decisions](DEPENDENCIES_AND_DECISIONS.md), [prioritized backlog](PRIORITIZED_BACKLOG.md).

Status of every task in this file: **PLANNED**. Nothing here has been executed as part of this plan.

## 1. Objective and learner benefit

Each Android build that reaches a student should be one that was proven against the real API, on real hardware, signed with the right key, and able to update the app the student already has. This phase does not make the app work. It produces the evidence that it does work, and gives every rollout a way back if it fails.

## 2. Current behaviour and evidence

| Area | Current state | Evidence | Class |
|---|---|---|---|
| Local quality gates | typecheck, lint, Jest (37 suites / 148 tests), release-config tests (5/5), secret scan and `release:validate` (production env) pass on `9456694` | Run on 2026-12-15 for this plan; see [00 §6](00_CURRENT_STATE_AUDIT.md#6-diagnostics-run-for-this-plan) | runtime-verified (local) |
| Expo compatibility, `expo-doctor` | Not run for this plan: it queries online registries | `docs/release/RELEASE_STATUS.md` records 18/18 on an older revision | historical |
| JS export (`npm run export:android`) | Not run for this plan | historical PASS in `RELEASE_STATUS.md` | historical |
| Emulator QA | Offline emulator APK of `c50094b` (an ancestor of `HEAD`, 10 commits earlier): onboarding, auth validation, Back, offline recovery messages checked. Every logged-in journey is **blocked** (no staging, no test account) | `D:\baraaq\docs\expo-android-qa-20261206\EXPO_ANDROID_QA_HANDOVER_EN.md` | historical |
| Signed artifact | Only debug-signed QA APKs exist (`D:\baraaq\artifacts\android\qa\*-NOT-FOR-RELEASE.apk`, `expo-android-3aa904b-offline.apk`) | `D:\baraaq\artifacts\android\README.md` | historical |
| Release decision | **NO-GO** for external/store release | `docs/release/RELEASE_STATUS.md` | historical |
| EAS safeguards | Builds, updates and submissions refuse to run without `EAS_EXTERNAL_UPLOAD_APPROVED`, plus `PRODUCTION_INTERNAL_TEST_APPROVED` (preview), `PRODUCTION_RELEASE_APPROVED` (production/update/submit), `EAS_SUBMIT_APPROVED` (submit) | `scripts/verify-eas-approval.mjs:13-26`; `package.json` `release:*` scripts | code-supported |
| Runtime/OTA | `runtimeVersion.policy = appVersion`; `updates.checkAutomatically = ON_LOAD`, `fallbackToCacheTimeout = 0`; EAS channels `development`, `staging`, `preview`, `production`; `preview` and `staging` builds use EAS environment `preview` | `app.json`, `eas.json` | code-supported |
| Identity | `com.baraq.app`, version `1.0.1`, `android.versionCode` `2` in `app.json`, but `eas.json` sets `appVersionSource: remote`, so EAS owns the real build number | `app.json`, `eas.json` | code-supported |
| Distribution channel conflict | The Android app students can download today, from `baraqapp.com/download`, is the **Capacitor build of the student web**, also `com.baraq.app`, versionCode `10000`, signed with the web release key. An Expo build with a different key or a lower versionCode cannot update it on the device: Android refuses both | Workspace memory record of 2026-10-27 / 2026-11-01; must be re-verified against the live `latest.json` before any decision | historical, needs re-verification |
| Monitoring | A provider-neutral reporter exists. It sends nothing unless `EXPO_PUBLIC_MONITORING_ENABLED` and `EXPO_PUBLIC_ERROR_REPORTING_URL` are set; no provider is approved | `src/services/observability/setup.ts`, `src/config/featureFlags.ts` | code-supported |
| Device E2E | Two Maestro flows: onboarding and an auth smoke that stops after sign-in | `e2e/maestro/01-onboarding.yaml`, `02-auth-smoke.yaml` | code-supported |
| iOS | `bundleIdentifier com.baraq.app` declared; no Apple account, signing or TestFlight | `app.json`; `RELEASE_STATUS.md` | historical |

**Evidence levels.** These are different claims. This plan never lets one stand in for another:

1. **L1 JS export:** the bundle compiles.
2. **L2 Emulator, offline:** layouts and local validation.
3. **L3 Emulator against the staging API:** real journeys.
4. **L4 Physical device against staging:** hardware, keyboard, fonts, performance.
5. **L5 Signed distribution artifact:** checksum and certificate verified; install over the previous version verified.
6. **L6 Store or channel approval:** a Play review, or publication on the self-hosted download page.

## 3. Target behaviour

- **Before:** a "release" is a debug-signed APK built offline, with no proof that login works.
  **After:** each candidate has a manifest that records the commit, EAS build ID or Gradle command, signing certificate SHA-256, versionCode, channel, runtime version and API origin. It also links the L3–L5 evidence.
- **Before:** an OTA `eas update` to `production` could reach any installed binary with the same `appVersion`.
  **After:** OTA updates go only to a channel whose binaries were verified for that runtime version, with a recorded rollback (`eas update:republish` of the previous group).
- **Before:** students who installed the Capacitor APK would be stranded by an Expo APK with another key.
  **After:** the owner has picked one Android app and one upgrade path (decision [D-01](DEPENDENCIES_AND_DECISIONS.md#d-01-which-android-app-students-receive)), and the version scheme guarantees upgrades.

## 4. Scope and boundaries

In scope: the staging environment request, test accounts, the device matrix, Maestro journeys, artifact provenance, version/key policy, channel/runtime policy, monitoring enablement, rollout and rollback, and the iOS prerequisites list.

Out of scope: running any EAS build, update or submission (each needs the approval variables above, set by the owner per action), publishing APKs to the website, and any server change. Server deployment is a separate process ([DEPENDENCIES_AND_DECISIONS.md](DEPENDENCIES_AND_DECISIONS.md#d-06-staging-environment)).

## 5. Entry prerequisites

- Decision D-01 is made: Expo replaces Capacitor, or Capacitor stays and Expo is shelved.
- Decision D-06 is made: a staging API exists, or the owner approves a non-destructive production test account (the current `preview` profile is documented to point at production temporarily).
- Phases [03](03_AUTH_BOOTSTRAP_AND_API_RELIABILITY.md) and [05](05_AI_CHARACTERS_AND_JOB_LIFECYCLE.md) P1 tasks are merged. Otherwise device QA re-confirms known defects.

## 6. Tasks

| ID | Task | Owner | Effort |
|---|---|---|---|
| MOB-P09-001 | Re-verify the live download page's manifest (`/download/android`, `latest.json`): package, versionCode, signer certificate SHA-256. Write them into `docs/release/RELEASE_STATUS.md` as the upgrade baseline | release/operations | S |
| MOB-P09-002 | Record decision D-01 and its consequence. If Expo replaces Capacitor, the Expo binary must be signed with the **same key** as the live Capacitor APK and use a versionCode **above** the live one (e.g. align with the `major*10000+minor*100+patch` scheme: 1.1.0 → 10100). Configure this through EAS credentials (upload the existing keystore) and `eas build:version:set`. If Capacitor stays, freeze Expo releases and say so in `RELEASE_STATUS.md` | owner + release | S (decision) / M (credentials) |
| MOB-P09-003 | Request a staging API origin with HTTPS, its own database, AI provider budget caps and synthetic seed data (2 students, one with history and one empty; one organization). Add its host to the `staging` profile through the EAS environment, not committed | backend/operations | M |
| MOB-P09-004 | Create isolated test accounts and an inbox for OTP/reset. Store credentials only in the Maestro runner's secret store (`STAGING_TEST_EMAIL`, `STAGING_TEST_PASSWORD`, as `02-auth-smoke.yaml` already expects) | operations | S |
| MOB-P09-005 | Extend Maestro with journey flows mapped to the acceptance IDs: `03-login-restore`, `04-library-upload`, `05-fahes-quiz`, `06-khota-plan`, `07-rasheed`, `08-job-background-resume`, `09-logout-switch-account`, `10-offline-recovery`. Each flow ends with assertions, not just taps | mobile | M |
| MOB-P09-006 | Device matrix (below): run L3 on the emulator and L4 on at least two physical devices; attach screenshots per state to the evidence folder `docs/release/evidence/<version>/` (proposed) | QA | M |
| MOB-P09-007 | Provenance manifest generator `scripts/release-manifest.mjs` (proposed). It reads the EAS build JSON or the local Gradle output, computes the APK/AAB SHA-256, runs `apksigner verify --print-certs`, and writes `release-manifest.json` with commit, profile, channel, runtimeVersion, versionCode and API origin extracted from the bundle | mobile/release | S |
| MOB-P09-008 | Upgrade test: install the currently distributed version, sign in, create data, install the candidate over it. The session survives or is cleanly re-requested, onboarding is not shown again, and there is no data loss | QA | S |
| MOB-P09-009 | OTA policy: production OTA only for JS-only fixes, only after L3 on the same runtime version; staged rollout (`--rollout-percentage`) where available; record the update group ID and the rollback command in the release record | release | S |
| MOB-P09-010 | Monitoring: pick a provider after a privacy review (decision D-07); upload source maps per build; verify one scrubbed test event from a staging build; set alert thresholds (crash-free sessions, JS error rate) | owner + mobile | M |
| MOB-P09-011 | Release record template `docs/release/RELEASE_RECORD_TEMPLATE.md` (proposed): evidence levels L1–L6 with links, go/no-go owner, rollback trigger list, observation window | release | S |
| MOB-P09-012 | iOS prerequisites list only: Apple developer account, bundle ID ownership, signing, TestFlight group, App Store privacy labels. No iOS build until the owner keeps iOS in scope (decision D-08) | owner | S |

### Device matrix (proposed minimum)

| Class | Example | Why |
|---|---|---|
| Small, low-end Android 10–11 | 360×640 dp, 2–3 GB RAM | text scaling, keyboard overlap, memory |
| Mid-range Android 13–14 | 393×873 dp | the most common student device class (assumption, confirm with analytics once monitoring exists) |
| Android 15 emulator | `baraq_test` AVD, API 35, x86_64 (already on disk at `D:\baraaq\toolchain\avd`) | repeatable L3 runs |
| Gesture navigation and 3-button navigation | both on one device | safe area and Back |
| Font scale 1.3 and 1.5; display size "large" | any | Arabic text growth |

## 7. Affected files

Existing: `eas.json`, `app.json`, `scripts/verify-eas-approval.mjs`, `scripts/validate-release-config.mjs`, `e2e/maestro/*`, `docs/release/*`, `src/services/observability/setup.ts`.
Proposed: `scripts/release-manifest.mjs`, `e2e/maestro/03-…10-*.yaml`, `docs/release/RELEASE_RECORD_TEMPLATE.md`, `docs/release/evidence/`.

## 8. UI and copy

None of the tasks add screens. The update path needs one visible element if D-01 chooses Expo: a forced-update notice when the API reports an unsupported client version. That is a proposed backend dependency, [B-07](FEATURE_AND_API_MATRIX.md#backend-dependencies).

> "يتوفّر إصدار أحدث من برّاق. حدّث التطبيق لمتابعة الدراسة دون انقطاع." — buttons: "تحديث الآن" / "لاحقًا" (the second appears only when the update is optional).

## 9. Contracts

- No mobile API contract change.
- Optional backend: a minimum supported client version header or endpoint ([B-07](FEATURE_AND_API_MATRIX.md#backend-dependencies)).

## 10. Tests mapped to tasks

| Task | Verification |
|---|---|
| P09-001/002 | `apksigner verify --print-certs` on the live APK and the candidate show the same signer SHA-256, and the candidate's versionCode is higher (MOB-AT-090) |
| P09-005/006 | Maestro flows pass on the emulator (L3) and on 2 devices (L4); the evidence folder holds screenshots (MOB-AT-091…097) |
| P09-007 | Manifest JSON matches `eas build:view` output, and the bundle's origin equals `https://api.baraqapp.com` for production (MOB-AT-098) |
| P09-008 | Upgrade-in-place test (MOB-AT-099) |
| P09-009 | A dry-run update to `staging`, then republish of the previous group restores the old bundle on a test device |
| P09-010 | A test event arrives scrubbed of tokens, emails and source text |

## 11. Acceptance criteria

- **Given** the live Android app installed on a phone and signed in, **when** the candidate is installed over it, **then** Android accepts the update without uninstalling, and the student either stays signed in or sees the login screen, never a crash or blank screen.
- **Given** a production candidate, **when** its manifest is reviewed, **then** it states L1–L5 with evidence links, and no level is claimed without a file.
- **Given** a bad OTA update, **when** the rollback command in the release record is run, **then** test devices return to the previous bundle on their next launch.

## 12. Risks, compatibility, rollout and rollback

- **Key mismatch** is irreversible for installed users: they must uninstall, which loses SecureStore sessions. Mitigation: P09-001/002 before any public Expo build.
- **`fallbackToCacheTimeout: 0` with `ON_LOAD`:** a new update applies on the *next* launch, so a bad update reaches users one launch later. Rollback is a republish of the previous group, and is only possible while the runtime version matches.
- **Preview pointing at production** risks data writes from QA. Mitigation: the existing `PRODUCTION_INTERNAL_TEST_APPROVED` gate plus test accounts that are clearly synthetic.
- **Rollout:** internal testers (`preview`), then a 10 % staged rollout where supported (or a limited download link), then 100 %. Observe at least 48 h of crash-free rate before each step.

## 13. Effort, dependencies, confidence

Overall M–L. It depends on owner decisions D-01, D-06, D-07 and D-08, and on the staging backend. P09-005/007/011 can run in parallel with phases 03–06. Confidence: high on what must be proven; medium on the distribution facts, which come from a historical record and need P09-001.

## 14. Exit gate and checklist

The gate passes when a candidate holds L1–L5 evidence for the critical journeys in the [acceptance matrix](ACCEPTANCE_AND_TEST_MATRIX.md), and D-01 is recorded.

- [ ] P09-001 live download baseline re-verified (planned)
- [ ] P09-002 signing/version policy decided and configured (planned)
- [ ] P09-003/004 staging and accounts (planned)
- [ ] P09-005/006 journeys on emulator and devices (planned)
- [ ] P09-007/011 manifest and record template (planned)
- [ ] P09-008 upgrade test (planned)
- [ ] P09-009 OTA policy (planned)
- [ ] P09-010 monitoring (planned)
- [ ] P09-012 iOS list (planned)

## 15. Handoff prompt

> Implement Phase 09 of `docs/mobile-professionalization/09_DEVICE_QA_AND_RELEASE_READINESS.md` in `D:\baraaq\code\current\Baraq-App`. Start with MOB-P09-001 and stop for the owner's decision D-01 before any credential or version change. Do not run `release:build:*`, `release:update:*` or `release:submit:*`, and do not set any `*_APPROVED` variable yourself: ask the owner per action. Keep test credentials in the runner's secret store. Record each evidence level separately, and never report an emulator pass as a device pass.
