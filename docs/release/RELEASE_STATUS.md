# Release status — phase 3

## Decision

**NO-GO for external distribution or store submission.** The repository is locally release-prepared, but the required evidence for a production release has not yet been produced.

## Passed locally

- Strict TypeScript type check.
- ESLint with zero warnings.
- 24 Jest tests across six suites.
- Expo Doctor: 18/18 checks passed.
- Production configuration validation with the approved HTTPS API domain.
- Android/iOS version metadata, runtime version, update URL, deep-link allowlist, and Android cleartext prohibition are present in the resolved Expo config.
- Dependency audit has no High or Critical findings after non-breaking remediation. Fourteen Moderate findings remain in Expo tooling's `uuid` chain.
- Textual secret scan found no sensitive source patterns; `.env.example` is the only tracked environment file.

## Blocked release gates

| Gate | Status | Required owner action |
| --- | --- | --- |
| Staging URL and test account | Blocked | Provide `STAGING_BASE_URL`, `STAGING_TEST_EMAIL`, and `STAGING_TEST_PASSWORD` through the secret manager. |
| Preview Android EAS build | Blocked | Supply a real staging URL and explicitly approve `EAS_EXTERNAL_UPLOAD_APPROVED=true`. |
| Production Android bundle / iOS archive | Blocked | Explicitly approve external upload and production release; run the gated EAS commands. |
| Store submission | Blocked | Explicitly approve `EAS_SUBMIT_APPROVED=true` after signed artifacts and metadata are reviewed. |
| E2E and real API journey | Blocked | Run against the staging build with the dedicated staging account. |
| Crash reporting provider | Blocked | Configure the privacy-reviewed observability adapter and validate a test crash. |
| Android JS export | Inconclusive | Metro started but did not complete within the 60-second execution guard; no artifact was produced. Re-run in a CI runner with a longer bounded job. |

## Safety controls in this repository

- EAS wrapper scripts fail closed when release approval variables are absent.
- `eas-build-pre-install` validates the API environment and rejects HTTP, local hosts, placeholder secrets, and `*.invalid` staging values.
- Observability defaults to disabled analytics, strips sensitive attributes, and transmits no error data until an adapter is explicitly configured.
- `baraq://reset-password` is the sole accepted inbound deep-link route.
- The CI quality gate runs type checking, tests, zero-warning lint, diff validation, secret scanning, a high-severity dependency audit, and Expo Doctor.

See `RELEASE_CHECKLIST.md`, `ROLLBACK_PLAN.md`, `INCIDENT_RUNBOOK.md`, `MONITORING_GUIDE.md`, `QA_SMOKE_TESTS.md`, and `ENVIRONMENTS.md` before changing this decision.