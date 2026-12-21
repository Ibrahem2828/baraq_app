# Design component migration map

Part of the [mobile professionalization plan](README.md). Executed in [Phase 02](02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md). This file is the single source for **which component survives**. Phase files link here rather than restating it.

Import-site counts come from a grep of `src/`, excluding tests, on `9456694` (2026-12-15). They show how much migration work each component needs. They do not measure quality.

## Principles

1. **No new design system.** `src/theme/` (tokens) and `src/components/ui/` (primitives) are the base. `src/design/` keeps only what has no equivalent: motion and the skeleton.
2. **Migrate by deletion of dead code first, then by alias, then by call site.** Each step must leave the app compiling and the tests green.
3. **One component per responsibility.** When two exist, the more widely used one wins, unless it has a defect the other one lacks.

## Decisions

| Responsibility | Keep | Retire | Import sites (keep / retire) | Migration | Task |
|---|---|---|---|---|---|
| Screen container | `components/layout/AppShell` (built on `ui/AppScreen`) | `layout/ContentContainer` (0); direct `AppScreen` use outside auth/legal | 49 / 0; AppScreen 13 direct | Delete ContentContainer. Keep direct `AppScreen` only for Splash, Onboarding, auth and legal screens, which intentionally have no app chrome. Fix the double entrance animation: AppShell renders `AnimatedScreen` and so does `AppScreen` (`AppScreen.tsx:40,62`); pass `animate={false}` from AppShell | MOB-P02-004 |
| Bottom padding for overlays | AppShell, applied to scroll **and** non-scroll content | current behaviour: padding only reaches `contentContainerStyle` when `scroll` (`AppScreen.tsx:70-99`) | – | Apply the inset to the non-scroll root as well. It becomes moot for tab screens once the character bar leaves them ([01](01_PRODUCT_NAVIGATION_AND_SCOPE.md)) | MOB-P02-005 |
| Screen header | Native stack header + `AppShell title/subtitle` for in-content titles | `layout/ScreenHeader` (0) | – | Delete | MOB-P02-001 |
| Section header | `design/components/BaraqSectionHeader` | `layout/SectionHeader` (0, also has an unlabelled Pressable at :31) | 41 / 0 | Delete SectionHeader. Move BaraqSectionHeader into `components/ui/SectionHeader` under its current export name, with a re-export for one release | MOB-P02-001, -006 |
| Pressable with feedback | `animated/PressableScale` | `design/motion/BaraqPressable`, kept as the implementation behind the alias | 12 | No change for call sites. Document PressableScale as the only public name | – |
| Fade-in | `animated/FadeInView` | `BaraqAnimatedPresence` as public name | 22 | Same as above | – |
| Card | `ui/AppCard` | `cards/QuizMiniCard` (0), `cards/TaskMiniCard` (0) | 75 / 0 | Delete the dead cards. `AnimatedCard` and `BaraqSelectableCard` stay as AppCard variants, but `BaraqSelectableCard` must move `accessibilityState.selected` from its inner View to the pressable (`BaraqSelectableCard.tsx:30`) | MOB-P02-001, MOB-P02-012 |
| Character hero | `features/characters/components/CharacterHeroCard`, with a compact variant | `brand/CharacterPlaceholder` outside onboarding; ad-hoc 74–112 dp character images on Home | 5 / 1 | Add `size="compact"` (≤ 120 dp tall) and use it on every screen with a primary action. Keep the 220 dp hero only where it is the whole content, for example an empty character screen | MOB-P02-008 |
| Loading | `design/components/BaraqSkeleton` for lists/cards; `ui/AppLoading` only for full-screen blocking waits (bootstrap, submit) | – | 42 / 35 JSX uses | Rule, not deletion: list and detail screens use skeletons that match the final layout | MOB-P02-009 |
| Empty / error / success | `ui/AppEmptyState`, `ui/AppErrorState`, `ui/AppSuccessState` | `components/feedback/index.ts` (pure re-export, 0 importers) | 26 / 67 / 6 | Delete `feedback/index.ts`. Add a `compact` illustration size by default inside cards: the 156 dp art pushes the retry button down (`AppEmptyState.tsx:42`) | MOB-P02-001, -010 |
| Offline | `ui/OfflineBanner` (global, `App.tsx:41`) + `BaraqOfflineState` only for screens with no cached data | – | 1 / 1 | Fix the banner's hard-coded `#334155` so it uses a theme token | MOB-P02-003 |
| Transient feedback | **New** `ui/AppToast`, built on the existing `BaraqToast` styling but with a queue, a timeout and `accessibilityLiveRegion="polite"` (proposed) | inline `BaraqToast` as a static box; `Alert.alert` for non-destructive notices | BaraqToast 1; Alert.alert 11 in 8 files | Keep `Alert.alert` only for destructive confirmations (logout, delete source, cancel job). Move success and info notices to AppToast | MOB-P02-011 |
| Confirmation dialog | `Alert.alert` with Arabic buttons (native, accessible) | – | – | Add confirmation where it's missing: cancel AI job, close support ticket | MOB-P05-006, MOB-P07-009 |
| Form fields | `forms/AppTextInput`, `AppPasswordInput`, `AppSelectField`, `FormErrorText` | – | 22 / 4 / 4 / 2 | Fix the row direction (see RTL). Add `maxFontSizeMultiplier` per the typography rule | MOB-P02-002, -007 |
| Option chips and swatches | **New** `ui/AppChoiceChip` (proposed). Every option gets its own label, `accessibilityRole="radio"` or `"checkbox"`, `accessibilityState.selected`, and a 48 dp target | ad-hoc swatches in `ProjectCreateScreen.tsx:122`, `ProjectEditScreen.tsx:100`, `CollectionCreateScreen.tsx:122`, `CollectionEditScreen.tsx:111`; subject pickers `QuizCreateScreen.tsx:260`, `StudyPlanCreateScreen.tsx:234` | – | Replace call sites one screen at a time | MOB-P02-012 |
| Icons | `ui/AppIcon` + new `directional` prop that mirrors chevrons and arrows from the logical direction (proposed) | hard-coded `chevron-back`/`chevron-forward`/`arrow-back-outline` choices (14 sites, 10 files) | 78 | Use logical names, `next`/`previous`/`back`/`disclosure`, mapped once | MOB-P02-002 |
| Motion | `design/motion/*` with its existing `useReducedMotion` | `hooks/useMotion.ts` (0), `useSuccessFlash` (0), dependency `lottie-react-native` (no `LottieView` anywhere) | – | Delete unused hooks. Remove the unused dependency in a separate commit, then rebuild the native app and check it (native module removal) | MOB-P02-001, MOB-P08-010 |
| Dev-only UI | – | "Design System Preview" link (`AuthFormShell.tsx:90`), "MVP Beta" badge (`AppHeaderMenu.tsx:187`), "Baraq Home" English badge (`HomeScreen.tsx:158`) | – | Remove from production builds | MOB-P02-013 |

## RTL helper migration

The current helper set in `src/config/rtl.ts` mirrors layout a second time. `App.tsx:23-28` forces native RTL. Under native RTL, React Native already lays out `flexDirection: "row"` right-to-left and swaps `textAlign` left/right. Yet `getDirectionalRow()` returns `"row-reverse"` and `getTextAlign()` returns `"right"` when RTL. The historical emulator screenshot `D:\baraaq\docs\expo-android-qa-20261206\final-registration.png` shows the consequence:
- field labels and the page heading sit at the left edge;
- the field icons sit on the left;
- the brand block is mirrored.

| Helper | Uses | Target |
|---|---|---|
| `getDirectionalRow()` | 198 | `"row"`: native RTL does the mirroring. Change the helper body first, so a single commit fixes all 198 sites. Then inline `"row"` over time |
| `getTextAlign("auto")` | many, via `AppText` | Return `"auto"`, or `"left"` meaning start under the RN swap. Verify on a device before choosing |
| `getDirectionalJustify`, `getLogicalEdge` (0 uses), `getDirectionalBorderRadius` | few | Replace with `start`/`end` style props, e.g. `paddingStart`, `borderTopStartRadius`. Delete the unused ones |
| `NotificationsScreen.tsx:200` `isRTL ? {left:-2} : {right:-2}` | 1 | `end: -2` |
| Test mock `AppTextInput.test.tsx:9` returning `"row-reverse"` | 1 | Update the mock together with the helper |

Order: device screenshot baseline, then the helper change, then a device screenshot comparison of the [visual QA set](02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md#visual-qa-protocol). This is MOB-P02-002, the first task of Phase 02. Every other visual change is judged after it.

## Arabic typography

- `src/config/fonts.ts` maps every weight to `System`/`sans-serif`, and `src/assets/fonts/` is empty (`.gitkeep`). The Android system Arabic font varies by vendor.
- **Decision D-04:** bundle one Arabic UI family with a Latin companion for scientific terms, for example IBM Plex Sans Arabic or Noto Sans Arabic. Both are SIL OFL; confirm the licence before bundling. Load it through the existing `FONT_ASSETS` path.
- Set `letterSpacing: 0` for all variants that render Arabic: `typography.ts` uses -0.4 for display/h1/h2 and +0.3 for caption, which `AppText.tsx:54` applies to every text. Non-zero tracking can break Arabic letter joining.
- Add `maxFontSizeMultiplier` per variant (proposed: body 1.6, labels/buttons 1.4, tab/bar labels 1.3). There are 0 uses today, so growth is unbounded. Any fixed 11 dp label (`CharacterBottomBar.tsx:97`) must go.

## Retirement checklist

Each line is one commit, with typecheck, lint and tests.

- [ ] Delete `layout/ScreenHeader`, `layout/SectionHeader`, `layout/ContentContainer`, `cards/QuizMiniCard`, `cards/TaskMiniCard`, `components/feedback/index.ts`, `hooks/useMotion.ts`, `useSuccessFlash` (planned)
- [ ] RTL helper change + device screenshots (planned)
- [ ] AppShell single animation + non-scroll inset (planned)
- [ ] `BaraqSectionHeader` → `ui/SectionHeader`, with a re-export for one release (planned)
- [ ] `AppChoiceChip` + 6 call sites (planned)
- [ ] `AppToast` + replace non-destructive `Alert.alert` notices (planned)
- [ ] `AppIcon` directional names (planned)
- [ ] Remove `lottie-react-native`, then native rebuild (planned)
