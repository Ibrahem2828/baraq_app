# Release checklist

Mark every item `PASS`, `FAIL`, `BLOCKED`, or `N/A` with an evidence link or command output.

## Preflight

- [ ] `npm ci`
- [ ] `npm run release:check`
- [ ] Android Preview build installed and smoke-tested
- [ ] iOS Preview/TestFlight build installed and smoke-tested
- [ ] Staging E2E flow completed with a non-production test account
- [ ] No P0 or unmitigated P1 issue remains

## Security and privacy

- [ ] Production API URL is HTTPS and has no path suffix
- [ ] SecureStore, logout, refresh rotation, and request correlation verified
- [ ] Secret scan and dependency audit reviewed
- [ ] Privacy policy, Data Safety, and App Privacy records reviewed

## Release controls

- [ ] Monitoring provider and source maps are configured
- [ ] Rollback owner and kill-switch owner are on call
- [ ] Release notes and store metadata are approved
- [ ] `EAS_SUBMIT_APPROVED=true` is explicitly supplied before a store submission
- [ ] `PRODUCTION_RELEASE_APPROVED=true` is explicitly supplied before production rollout
