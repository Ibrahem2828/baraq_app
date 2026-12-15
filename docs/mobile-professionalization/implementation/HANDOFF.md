# Handoff / continuation record

Last updated 2026-12-16. Branch `impl/mobile-ui-20261216`, tip `94ed701` + this documentation commit. Tree clean before the docs commit.

## Completed IDs

MOB-P03-001, MOB-P03-002, MOB-P03-003 (list contract), MOB-P04-001 (upload transport, unit level only).

## Blockers

None for code work. Runtime evidence needs an Android emulator session and a local Django backend (see the README); both are available on this machine but not yet started.

## Next executable steps, in order

1. **Runtime baseline.** Start the AVD (record its process id; stop only that process afterwards). Build or reuse an APK pointing at a local backend (`EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000`). Seed a disposable student with a completed profile and one subject. Confirm F-01 is fixed on `dfafb2c` (and failing on `9456694` if a before screenshot is wanted).
2. **Native upload check (F-03).** Upload a small PDF to the local backend from the app. Confirm the stored file's size and bytes, and the refreshed library list.
3. **MOB-P02-002 RTL evidence.** Screenshot representative screens (login, home, a form, a list) before changing `src/config/rtl.ts`. Then implement the single direction strategy, with before/after screenshots.
4. **Shell, tokens, typography** (MOB-P02-001/003/004/005/006/013), then **navigation** (MOB-P01-001..005: remove `CharacterBottomBar`, de-duplicate tab routes).
5. **Home and Library** as the first representative screens; review on the emulator before propagating.
6. Continue with phases 05, 06, 07, 08 per [PRIORITIZED_BACKLOG.md](../PRIORITIZED_BACKLOG.md).

## How to review what exists

```powershell
git switch impl/mobile-ui-20261216
npm ci
npm run typecheck; npm run lint; npm test
```

To see the F-01 test fail, check out `9456694`, copy in `src/test/backendEnvelopes.ts` and `src/services/api/__tests__/listContract.test.ts`, and run Jest on that file.

## Not done and not distributed

No APK, AAB, EAS build, OTA update or store submission was produced. Nothing was deployed. The Android distribution question (D-01: Capacitor APK versus the Expo app, signing key and versionCode) remains open.
