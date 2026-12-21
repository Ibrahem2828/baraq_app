# Release 1.1.1 (versionCode 10101): Android APK published 17 December 2026

Status: **PUBLISHED** at `https://baraqapp.com/download/android` (replaces 1.1.0 on the same link). Published at the owner's request in chat. No secrets in this file. Read together with `RELEASE_1.1.0.md` (build recipe, rollback, limitations that still apply).

## Why 1.1.1

1.1.0 showed Arabic field labels cut off on the emulator: "كلمة المرور" appeared as "كلمة" (F-55). 1.1.1 fixes that and changes nothing else.

## Cause and fix (F-55)

- Observed: the accessibility node of the label had the full text and the full width (153 px), but only the first word was drawn and the label stayed one line tall. That is a text box laid out narrower than its text, so the second word wrapped onto a second line that the one-line-high view clipped.
- Ruled out: the explicit `letterSpacing: 0` on every text style. It is now omitted when zero (harmless, kept, covered by a test), but the label was still cut in the build that contained only that change.
- Fixed by not relying on a content-sized box: the field label is now a direct child of the field column (it spans the full width; the required asterisk is nested text), and the button label fills its button (`alignSelf: stretch`, centered, shrinkable). On the emulator the same login and registration screens then showed every label whole ("كلمة المرور"، "تأكيد كلمة المرور"، "رقم الهاتف").
- Not proven: the exact underlying mechanism (a width rounding difference between measuring and drawing is the working explanation). Other content-sized text (chips, badges, tab labels) can still be affected; none was observed on the screens checked.

## Identity

| Item | Value |
|---|---|
| Package / version | `com.baraq.app`, 1.1.1, versionCode 10101 |
| File | `baraq-1.1.1.apk`, 119,579,650 bytes (about 114 MB) |
| SHA-256 | `9bfac34d038abb7b35540f9f47c6e4aa6905bf8b884ca7440540026fea10c45d` |
| Signing certificate SHA-256 | `3fc35383de0fb057ac0469eb528992022cecf86b60e348d1e908571beba0ea72` (same release key) |
| minSdk / ABIs | 24 / arm64-v8a, armeabi-v7a, x86_64 |
| Source | branch `impl/mobile-ui-20261216`, release commit `db1b3db` |
| API origin / cleartext | `https://api.baraqapp.com` / off; no local addresses in the bundle |

## Verified

- Jest 70 suites, 289 tests; typecheck and lint clean (before the build).
- `apksigner` valid (v2), `aapt` identity above.
- Emulator (Android 15): installed over 1.1.0 with `install -r` (the in-place upgrade path between two builds of this app works, same key); login and registration screens show all labels whole. Evidence: `evidence/` screenshots 70-73 (login 1.1.0 clipped; 1.1.1 with only the letterSpacing change, still clipped; 1.1.1 with the final fix; registration 1.1.1).
- Server: file checksum matched on the server before the manifest switch. Public path: the link `/download/android` returns 302 to the file, the manifest, checksum file and download page show 1.1.1 / 114.0 MB, and a full download of the public URL made on the server itself had the expected size and SHA-256; the first and last 100 bytes fetched with range requests from here matched the local file. A full download from this workstation was cut at 106.5 of 119.6 MB after 868 s (the same unstable home connection that interrupted the upload), so it is not counted as a verification; the file served is byte-identical to the signed APK checked above.

## Not verified

Same as 1.1.0: an upgrade over the old web-wrapper 1.0.0, any sign-in against the live backend, a physical phone. Quiz-start button on a device (not re-run; its label uses the same fixed button component). The first onboarding slide (F-58) is unchanged.

## Upload note

The first upload was cut at 67.6 MB (connection reset by the server link). The partial file was checked as an exact byte prefix of the local APK and the rest was appended, then size and checksum were verified on the server before the manifest was switched. The manifest was switched last, as required.

## Rollback

`latest.json.pre-1.1.1` on the server holds the 1.1.0 manifest and the 1.1.0 files are kept:

```bash
ssh baraq@vps.molhamyic.cloud 'cd ~/downloads/android && cp -p latest.json latest.json.bad-1.1.1 && cp -p latest.json.pre-1.1.1 latest.json'
```

Phones already on 1.1.1 stay on it (a lower versionCode cannot install over it); fix forward with a higher versionCode.
