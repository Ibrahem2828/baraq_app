# Incident runbook

## First 15 minutes

1. Assign incident commander and communications owner.
2. Capture release ID, build ID, platform, environment, request ID, and first observed time.
3. Classify: login/refresh, AI jobs, upload, 5xx, crash, deep link, or privacy/security.
4. Mitigate with backend capability disablement, rollout pause, or tested rollback.
5. Do not paste access tokens, refresh tokens, source content, transcripts, or user data into tickets or chat.

## Service-specific checks

- **Authentication:** inspect backend request IDs and refresh-token rotation/blacklist errors.
- **AI jobs:** inspect queue health, job status distribution, and capability/subscription denials.
- **Uploads:** inspect MIME/size validation, object storage health, and request IDs.
- **Crashes:** compare crash rate by app version, build number, runtime version, and update channel.
- **Deep links:** validate only `baraq://reset-password` with `uid` and `token` query parameters.

## Closure

Record impact, root cause, mitigation, rollback decision, corrective action, and owner. Review before the next rollout stage.
