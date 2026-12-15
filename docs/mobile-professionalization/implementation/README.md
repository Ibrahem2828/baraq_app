# Implementation status

Branch `impl/mobile-ui-20261216`, cut from `docs/mobile-plan-20261215` (`1e18b8d`), which contains the Phase 0 session fix (`9456694`). Started 2026-12-16. Task IDs and findings are those of the [audit](../00_CURRENT_STATE_AUDIT.md) and [backlog](../PRIORITIZED_BACKLOG.md).

## Baseline (before any change, branch tip `1e18b8d`)

| Check | Result |
|---|---|
| `npm run typecheck` | pass |
| `npm run lint` | pass |
| `npm test` | 37 suites / 148 tests pass |
| `npm run test:release-config` | 5 / 5 pass |
| `npm run security:scan` | pass |

## Completed and verified at unit level

| Commit | Finding / tasks | What changed | Verification |
|---|---|---|---|
| `dfafb2c` | F-01, MOB-P03-001/002/003 | `unwrapPage` keeps `meta` from the backend envelope; every paginated list API uses it; malformed list responses throw instead of becoming empty lists | `src/services/api/__tests__/listContract.test.ts` is built from the backend renderer's shape. It failed 9/9 before the change and passes 9/9 after |
| `f9f798d` | F-03, MOB-P04-001 | Upload declares `multipart/form-data`, has no 20 s timeout, accepts `onProgress` and `signal` | `src/features/sources/api/__tests__/uploadTransport.test.ts` uses the real `apiClient` with a capturing adapter. It shows that FormData is serialized to JSON on the default header (the bug) and stays FormData after the fix |
| `94ed701` | – | Lint rule in the new tests | – |

After these commits: typecheck pass, lint pass (0 warnings), Jest 38 suites / 157 tests pass.

## Not verified (state plainly)

- **F-01 on a device.** The signed-in, complete-profile launch has not been run on an emulator or against a backend. The unit test proves the client parses the real envelope; it does not prove the screens render.
- **F-03 natively.** The test proves what axios hands to the network layer. Whether React Native's networking layer builds a correct multipart body with boundary and file bytes, and that the Django server stores the file, still needs a run against a local backend.
- **Not started:** UI-facing changes (RTL, shell, typography, tokens, navigation, Home, Library, AI forms, quizzes, plans, account), the upload progress/cancel UI, and all screenshots.

## Runtime availability

`D:\baraaq\toolchain` holds a JDK 21, the Android SDK and an x86_64 AVD (`baraq_test`, Android 15). `adb` is not on `PATH`; it is under `toolchain\android-sdk\platform-tools`. The 2026-12-06 QA built a release APK with local Gradle (see `D:\baraaq\docs\expo-android-qa-20261206\EXPO_ANDROID_QA_HANDOVER_EN.md`); no emulator has been started for this work.

## Files still to create here

`DESIGN_DECISIONS.md`, `SCREEN_ACCEPTANCE_MATRIX.md`, `QA_AND_VISUAL_EVIDENCE.md` (created when their content exists), and the evidence media folder. See [HANDOFF.md](HANDOFF.md).
