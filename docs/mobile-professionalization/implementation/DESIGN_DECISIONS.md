# Design decisions (implementation)

Decisions taken while implementing the plan, with the reason and the evidence level. Plan IDs refer to
[../02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md](../02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md). Where a decision
revises the plan, the revision is stated.

Evidence levels: **device** (seen on the Android emulator), **unit** (automated test), **code** (read from source only).

## 1. Visual direction

Keep the existing Baraq identity (deep navy `#17233B`, restrained gold `#E2A72E`, character accents) and make
it calmer rather than new: more content in the first viewport, fewer competing chrome layers, readable text on
every surface. No new component library and no new design system was introduced; existing primitives were
fixed in place (see the migration map for what remains).

## 2. Navigation: no global character bar (F-06, MOB-P01-001) - device

The 96 dp character bar was removed. It covered content and swallowed taps (a tap on the Physics subject
button opened Fahes). Each enabled character stays reachable from a screen that explains it: Home cards,
the Plans and Quizzes tabs, Library actions, and the characters hub in the header menu.

## 3. Right-to-left: native RTL only (F-02, MOB-P02-002) - device, unit

`App.tsx` forces native RTL, so React Native already mirrors `row`, flex alignment and start/end props.
The direction helpers in `src/config/rtl.ts` are therefore *logical* (same value in both modes) and never add a
manual `row-reverse`. Text inputs no longer force a physical alignment. About 200 call sites of
`getDirectionalRow()` were not individually reviewed; directional icons are still to be audited.

## 3a. Safe areas: pad only what navigator chrome does not cover (F-56, MOB-P02-004/005) - unit, device

`AppScreen` used to pad all four safe-area edges. Under a visible navigator header the top edge was applied a
second time, and above the bottom tab bar the bottom edge left an empty band. `AppScreen` now reads
`HeaderHeightContext` and `BottomTabBarHeightContext` and pads the top edge only when no header is above it and
the bottom edge only when no tab bar is below it; side edges always apply and an explicit `edges` prop still wins.
`@react-navigation/elements` is now declared as a direct dependency (it was already installed through
bottom-tabs and native-stack, so there is one shared copy and the contexts match - checked with `npm ls`).
`AppShell` no longer wraps its content in a second entrance animation.

Device result (same account, same screens): the first card on Home starts at y=338 instead of y=465 (about 48 dp higher), and Home and Library content now runs down to the tab bar instead of stopping about 65 px above it (`evidence/22`, `evidence/23` against `17`, `18`).

## 4. Colour and contrast (MOB-P02-003) - unit

Measured WCAG ratios before the change (light theme): `text.muted` 3.0:1 on card and 2.9:1 on background,
`text.disabled` 1.8:1, Kholasa accent 2.9:1. Dark and fire passed. Changes, all in the light theme only:

| Token | Before | After | Ratio on card (white) |
|---|---|---|---|
| `text.secondary` | `#6B7280` | `#4B5565` | 7.5:1 |
| `text.muted` | `#8A95A8` | `#5B6577` | 5.9:1 (5.3:1 on `surface.muted`) |
| `text.disabled` | `#AEB9CC` | `#7C879B` | 3.3:1 on `surface.muted` (disabled text is exempt from AA) |
| `characters.kholasa` | `#EF6AA5` | `#D6417F` | 4.3:1 |

`src/theme/__tests__/themeContrast.test.ts` now fails if any of the three themes drops below 4.5:1 for
primary/secondary/muted text on background, card and muted surfaces, below 4.5:1 for button labels, or below
3:1 for character accents.

Brand accents stay as they are (gold `#E2A72E` is 2.1:1 on white and is **not** used for text). Tinted chips
(`AppBadge`) keep their hue but their label colour is now computed with `ensureContrast` so it reaches 4.5:1 on
its own background; solid chips pick the more readable of white and near-black. Known gaps, not fixed here:
form-field and card hairline borders are below 3:1 in all themes (decorative or paired with a label today), and
the gold progress fill has not been checked against its track.

Hard-coded colours removed: danger pressed state (now a darkened token), offline banner (now
`text.primary`/`text.inverse`, readable in all themes), character placeholder tints (now derived from the
accent, which also fixes the light pastel box in the dark and fire themes), error-boundary background.

## 5. Themes and device appearance (MOB-P02-003) - unit

The theme preference has a new value, `system`. New installs default to it and follow the device's light/dark
setting live. An explicit choice (light, dark, fire) is never overridden. Stored v0 settings kept `mode` even
when it was only the install-time default, so they are migrated to an explicit preference: an upgrade never
changes what a student sees. Settings shows a fourth chip, "تلقائي" (one word on purpose, see F-55 below). Device result: on a fresh install the app switched to the dark theme live when the emulator's night mode was turned on, without restarting (`evidence/25`).

## 6. Typography (MOB-P02-007, partly) - unit

Letter spacing is 0 for every text variant: any tracking breaks Arabic letter joining, and `tight`/`wide`
were removed. A test enforces a line height of at least 1.3x the font size. The plan's per-variant
`maxFontSizeMultiplier` caps were **not** adopted: nothing demonstrated that a specific control needs one, and
the product requirement is that enlarged text lays out flexibly.

**Text is clipped on Android (F-55, device).** Content-sized Arabic labels lose their second word: the login field label shows "كلمة" instead of "كلمة المرور" (`evidence/21`), the first theme chip showed "حسب" for "حسب الجهاز" (`evidence/24`), and two full-width buttons on source details wrapped "معالجة المصدر" and "حذف المصدر" onto two lines (`evidence/20`). The accessibility tree reports the full text with a box about 10-15% narrower than the text needs, so the box is measured too small for the glyphs that are drawn. All affected labels are medium or semi-bold weights of the platform font; the bundled typeface decision below is the intended fix because it gives the measurer and the renderer the same font. The new chip label was shortened to one word so the feature does not ship visibly clipped; the underlying defect is not fixed.

**Typeface (D-04): IBM Plex Sans Arabic, bundled (commit `0b139a7`).** Four files (Regular, Medium, SemiBold,
Bold; 236-247 KB each, about 970 KB in total) were downloaded with the owner's approval from the `google/fonts`
repository (`ofl/ibmplexsansarabic`) into `assets/fonts/`, together with its SIL Open Font License 1.1 text
(`OFL-IBMPlexSansArabic.txt`). Each weight is its own font family registered in `src/config/fonts.ts`, and `AppText`
sets `fontWeight: "normal"` on top of the family so Android never synthesises a bold on a bold file. Device result:
the login, Home and Account screens render in the new face with correct shaping and diacritics
(`evidence/26`-`28`). Not checked: Arabic numerals and Arabic/Latin mixes beyond the file names and dates already
on screen, and how the face looks in the dark and fire themes.

**The font did not fix F-55.** The bundled face was the first thing tried, on the guess that the measure and the
renderer were using different fonts. They were not: with the font in place the login label is still "كلمة"
(`evidence/26`). Six more single-variable experiments followed, each built only in a throwaway copy and run on the
same screens (login label, "رفع مصدر" button and link, source-details buttons). None of them changed the result:

| Variable changed (throwaway build only) | Result |
|---|---|
| Entrance animation (`FadeInView`) replaced by a plain `View` | still wraps (`evidence/29`) |
| `writingDirection: "rtl"` removed from `AppText` | still clipped |
| `textBreakStrategy="simple"` and `android_hyphenationFrequency="none"` | still clipped |
| Every `AppText` forced to the Regular family | still clipped (the box got narrower, as expected) |
| `lineHeight` and `letterSpacing` removed from `AppText` | still clipped |

What is established: the accessibility tree gives the right text and a box about as wide as the whole string, but the
second word is not drawn (a one-line box) or wraps to a second line (a two-line box). It only affects text whose width
comes from its own content (labels beside icons, buttons that are not full width), never text that fills a column.
What is not established: the cause. The next things to try are the same screens on a physical device and on another
Android version, to separate an emulator or Android 15 problem from a React Native 0.81 new-architecture text
measuring problem, and a reproduction with a bare `Text` in a row in a scratch app. Until then the defect is open and
the one-word theme chip is a workaround, not a fix.
