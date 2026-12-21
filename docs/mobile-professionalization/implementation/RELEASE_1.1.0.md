# Release 1.1.0 (versionCode 10100): Android APK published 17 December 2026

Status: **PUBLISHED** at `https://baraqapp.com/download/android` (stable link, redirects to the file). Published at the owner's request in chat. No secrets in this file.

## Identity

| Item | Value |
|---|---|
| Package | `com.baraq.app` (same as the previously published web-wrapper app, 1.0.0 / 10000) |
| Version | 1.1.0, versionCode 10100 (must be above the published 10000; also clear of the unpublished web build 1.0.1 = 10001) |
| File | `baraq-1.1.0.apk`, 119,579,622 bytes (about 114 MB) |
| SHA-256 | `056eb16d98f00203a98d6cac5615deaff7288861ec67c6e3ff33afc32718e9c3` |
| Signing certificate SHA-256 | `3fc35383de0fb057ac0469eb528992022cecf86b60e348d1e908571beba0ea72` (the same release key as 1.0.0, so phones update in place) |
| Signature scheme | v2 only (enough for minSdk 24) |
| minSdk / ABIs | 24 (Android 7.0) / arm64-v8a, armeabi-v7a, x86_64 |
| Source | branch `impl/mobile-ui-20261216`, release commit `25a33ee` (docs commits after it do not change the app) |
| API origin in the bundle | `https://api.baraqapp.com` (production values of `eas.json`); cleartext traffic off |

## How it was built (local, no EAS)

1. Throwaway git worktree at `D:\baraaq\runtime\tmp\mobile-build` checked out at `25a33ee`, `node_modules` joined from `D:\baraaq\runtime\dependencies\mobile`.
2. Native project copied from the earlier QA build (`D:\baraaq\wt\release-expo-android-qa-20261206\android`), manifest restored from there (HTTPS only), `versionCode`/`versionName` patched, a release signing configuration added that reads `keystore.properties` (kept outside Git; removed after the build).
3. `gradlew :app:createBundleReleaseJsAndAssets --rerun assembleRelease` with `EXPO_PUBLIC_API_BASE_URL=https://api.baraqapp.com`, `EXPO_PUBLIC_APP_ENV=production`, `-PreactNativeArchitectures=armeabi-v7a,arm64-v8a,x86_64`. 3 min 36 s (warm cache).
4. Staged copy: `D:\baraaq\artifacts\android\release-1.1.0\` (APK, `.sha256`, the new `latest.json`).

## What was verified

- `apksigner verify`: signature valid, certificate fingerprint equals the one in the published manifest.
- `aapt`: package, 10100, 1.1.0, minSdk 24, three ABIs. Bundle contains no `10.0.2.2` or `localhost:8000`; manifest `usesCleartextTraffic=false`.
- Emulator (Android 15, x86_64): fresh install of the signed APK launches, onboarding and login screens render, no crash in the log.
- Server: file uploaded first, SHA-256 identical on the server; the manifest switched last; the public link returns 302 to the file; the full file downloaded through the public link has the same SHA-256 and the same signing certificate; the download page shows 1.1.0, 114.0 MB.

## What was not verified

- An in-place upgrade from the live web-wrapper 1.0.0 on a device (the old APK was not available locally). The upgrade conditions hold on paper: same package, same certificate, higher versionCode.
- Any sign-in or data flow against the live backend (`0a86642`); no production account was used. Flows were tested only against a local backend at `ce57fb5`.
- A physical phone; any 32-bit ARM device (armeabi-v7a is in the file, untested).
- F-55 (a second word of some Arabic labels cut off on the emulator) is still open and shows on the login form ("كلمة" instead of "كلمة المرور").

## Known limitations of this release

- The first onboarding slide has text over its artwork and the character image sits in a white box (F-58); not changed in this work.
- The file is about 15 times larger than the previous one (native engine and three ABIs); a per-ABI split would cut it to a third or less.
- Students update by installing over the old app; the app is different (new interface, signed out), and a phone that updated cannot go back without uninstalling.
- Privacy and terms pages have no date and no owner-approved final text; account deletion is not available (B-02).

## Rollback

The previous manifest and the 1.0.0 files are still on the server. To make `/download/android` serve 1.0.0 again:

```bash
ssh baraq@vps.molhamyic.cloud 'cd ~/downloads/android && cp -p latest.json latest.json.bad-1.1.0 && cp -p latest.json.pre-1.1.0 latest.json'
```

Phones that already installed 1.1.0 stay on it (Android refuses a lower versionCode); to fix them publish 1.1.1 with a higher versionCode, signed with the same key.
