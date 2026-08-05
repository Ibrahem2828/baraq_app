# Rollback plan

## Triggers

Rollback on a verified authentication outage, AI-job failure spike, crash regression, critical privacy issue, or failed checkout/subscription path.

## Actions

1. Freeze rollout and record the release/build ID.
2. Disable affected AI capability or feature in the backend/admin capability configuration.
3. If the issue is JavaScript-only and runtime-compatible, publish a tested rollback update to the same EAS channel.
4. Otherwise halt the Play/App Store rollout and promote the last verified binary.
5. Validate login, refresh, source upload, AI job, result opening, and logout on the restored release.
6. Document the incident, owner, timestamps, affected cohort, and follow-up action.

Never publish an OTA update after a native dependency/configuration change without a compatible new binary.
