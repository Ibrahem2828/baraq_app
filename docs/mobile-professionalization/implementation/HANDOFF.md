# Handoff / continuation record

Last updated 2026-12-16. Branch `impl/mobile-ui-20261216`, code tip `149e3cd` + the task-count commit + this documentation commit. Tree clean before the docs commit.

## Completed IDs

MOB-P03-001, MOB-P03-002, MOB-P03-003 (list contract), MOB-P04-001 (upload transport), MOB-P06-001 (attempt start), MOB-P06-003 (submit safety), MOB-P06-004 (result review, partly: no short-answer key, English recommendations are backend), MOB-P06-006/007/009/010 (in part, plans). Verified on an emulator against a local backend; see [QA_AND_VISUAL_EVIDENCE.md](QA_AND_VISUAL_EVIDENCE.md).

## Blockers

No product decision blocks the work. D-03 is decided (app-created project, `eacc1cf`).

## Next executable steps, in order

1. **F-51 / D-03: done at `eacc1cf`.** The app finds or creates the student's project before the first folder or upload; verified on the emulator (see QA_AND_VISUAL_EVIDENCE.md). Remaining in this area: wire the upload `onProgress`/`signal` into the form (MOB-P04-002), map backend validation messages to Arabic (F-52), and the 25 MB client limit versus the backend's 50 MB (blocked on the 54 MiB proxy deploy, which is not done).
2. **MOB-P02-002 RTL: done at `9651977`** (helpers are logical; emulator after-shots `evidence/08`-`11`). Remaining RTL work: inspect directional icons (back, chevrons, arrows), the few physical `left`/`right` offsets in `AppShell`, `CharacterPlaceholder`, `AppHeaderMenu` and `NotificationsScreen`, and mixed Latin/Arabic text in inputs; verify dark and fire themes.
3. **Navigation: bar removal done at `ffde8b9`** (MOB-P01-001). Shell, tokens and letter spacing are done at `1e43f05` (see DESIGN_DECISIONS). The typeface (D-04) is bundled at `0b139a7`. Open and blocking a polished result: F-55 (clipped second word in content-sized Arabic labels). The font and six other single-variable changes did not fix it, so the cause is unknown; the next step is the same screens on a physical device or another Android version, then a bare-`Text`-in-a-row reproduction. Navigation tabs-once work is done at `4c82917` (see DESIGN_DECISIONS 2a). Still to do in MOB-P01: 006 (Home rebuild), 007 (one AI task form), the Plan and Quiz tab content merge of 003, and the Kholasa/Sada route-type split of 009. Older text follows: de-duplicate the tab destinations that also exist as stack screens, one tab-bar visibility rule for detail screens, deep links and tests. Then **shell, tokens, typography** (MOB-P02-001/003/004/005/006/013), including F-56 (content clipped above the tab bar) and F-55 (two-word button labels wrapping).
4. **Home: done at `519b134`. Unified AI task form: done at `21798eb`/`bdeb804`; manual quiz and plan forms send a project since `3dc68f8` (F-60).** All verified on the emulator against the local backend (QA run 9). Still open from this area: a finished AI job's result screen and the replace-on-result behaviour (need the AI service or a contract-faithful fixture), a per-code Arabic error copy for credits and disabled capabilities, and whether the live backend (`0a86642`) has the same project rule for manual quizzes and plans.
5. **Create/detail screens: done at `f971378`** (F-61 compact hero, F-59 compact confirmation, Arabic quiz status; device run 10). F-57 was a wrong finding and is retracted. **Next:** F-62 (quiz with 0 questions offers a start button), F-63 (tab-root header buttons flush with the left edge), the offline banner's double top inset, then the rest of Phase 06 (plan details, MOB-P06-006..011). Then Phases 07 and 08 per [PRIORITIZED_BACKLOG.md](../PRIORITIZED_BACKLOG.md), and the upload `onProgress`/`signal` wiring (MOB-P04-002). F-55 stays open and needs a physical device or another Android version.
6. **Quiz solving and results: done at `784571a` and `b6d22f4`** (F-64 start crash, F-65 submit with gaps, F-62 start guard, F-66 score order; device run 11). **Next in this area:** answer persistence when leaving the screen (MOB-P06-002), the timer and auto-submit, resuming an attempt from the list, abandon; F-69 (gold bar inside choice cards). Backend-owned: F-67 (English recommendations), F-68 (no short-answer key, exact-match grading).
7. **Plans tab, week, details, plan form: done at `149e3cd` (+ the task-count fix)** (MOB-P06-006/007/009/010 in part, F-70, F-71; device run 12). **Next in this area:** MOB-P06-008 (pagination, debounced search), MOB-P06-011 (recommendations), the task details screen, an empty week and pull-to-refresh on the new tab on a device, F-72 (button row widths) and F-73 (gold bar on cards). Then Phases 07 and 08.
8. **Account and support: done in part at `5cf3eb2`** (MOB-P07-003, 004, 009 and 005 in part; device run 13 covers the Account tab and the subscription screen only). **Next:** profile edit as one flow (001), setup screens (002), notifications pagination (005), organization join (008), the owner's legal text and retention statement (007), account deletion with B-02 (006). Release 1.1.0 (versionCode 10100) is described in the release record.

## Device-run recipe (worked on 2026-12-16)

Everything below is local and disposable; nothing touches production.

1. **Postgres:** `D:\baraaq\runtime\envs\ai312\Scripts\python.exe` with `pgserver` (`get_server(Path(r"D:\baraaq\runtime\envs\pgdata"), cleanup_mode=None)`), create a database such as `baraq_mobile`. The role `baraq_backend_ci` already exists. Stop it later with `pg_ctl stop` from the `pgserver` binaries.
2. **Redis:** `fakeredis.TcpFakeServer(("127.0.0.1", 6379), server_type="redis")` from `D:\baraaq\runtime\envs\backend312`. Do not name the script `redis.py`; it shadows the real package.
3. **Backend:** env from `D:\baraaq\runtime\envs\backend_ci_env.sh`, then `DATABASE_URL` for your database, `ALLOWED_HOSTS` including `10.0.2.2` and `api.baraqapp.com` (settings require the public API host), relaxed `THROTTLE_*`, `MEDIA_ROOT` outside the repo. `python manage.py migrate`, seed a student with a completed profile and a subject, then `runserver 127.0.0.1:8000 --noreload`. For uploads also seed a project and a folder inside it (F-51).
4. **APK:** copy the generated `android/` from the 2026-12-06 QA worktree into a throwaway worktree of this branch (do not modify the repository). In that copy only: `usesCleartextTraffic="true"` in `AndroidManifest.xml`; a `metro.config.js` with `watchFolders` for the real `node_modules` target and an `index.js` entry if `node_modules` is a junction (Metro refuses files outside the project root). Build with JDK 21, `ANDROID_HOME=D:\baraaq\toolchain\android-sdk`, `GRADLE_USER_HOME=D:\baraaq\toolchain\gradle-home`, `EXPO_PUBLIC_APP_ENV=development`, `EXPO_PUBLIC_API_BASE_URL=http://10.0.2.2:8000`, and in PowerShell quote the Gradle arguments (`'-Dorg.gradle.parallel=false'`): `.\gradlew.bat :app:assembleRelease --no-daemon --max-workers=2 -PreactNativeArchitectures=x86_64`. About 7 minutes cold. Generating a new native project needs Node 22.
5. **Emulator:** `baraq_test`, headless (`-no-window -gpu swiftshader_indirect -memory 3072`), then `adb shell svc wifi enable; svc data enable` (the AVD is saved with networking off). Drive it with `adb` plus `uiautomator dump`; set `MSYS_NO_PATHCONV=1` in Git Bash so `/sdcard` paths are not rewritten.
6. Stop only the processes you started (record their ids), put the AVD back offline if you want the old default, and remove the throwaway worktree **after removing the `node_modules` junction** so the real dependencies are not deleted.

## How to review what exists

```powershell
git switch impl/mobile-ui-20261216
npm ci
npm run typecheck; npm run lint; npm test
```

To see the F-01 test fail, check out `9456694`, copy in `src/test/backendEnvelopes.ts` and `src/services/api/__tests__/listContract.test.ts`, and run Jest on that file.

Release 1.1.1 (versionCode 10101) fixed the clipped field labels and is described in `RELEASE_1.1.1.md`; it supersedes 1.1.0 on the download link.

## Distribution status

Updated 17 December 2026. A locally built, release-key-signed APK (1.1.0, then 1.1.1) was published on the self-hosted download link at the owner's request; see `RELEASE_1.1.0.md` and `RELEASE_1.1.1.md`. No EAS build, OTA update, store submission or AAB was produced, and no server other than the download folder was touched. The D-01 question (Capacitor APK versus the Expo app) was resolved in practice by that request; the in-place upgrade over the old web-wrapper 1.0.0, sign-in against the live backend and a physical-device run are still unverified.
