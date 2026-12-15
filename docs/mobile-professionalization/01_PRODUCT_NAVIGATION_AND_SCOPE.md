# Phase 01: Product, navigation and scope

Part of the [mobile professionalization plan](README.md). Shared references: [screen matrix](SCREEN_AND_ROUTE_MATRIX.md), [decisions](DEPENDENCIES_AND_DECISIONS.md), [acceptance matrix](ACCEPTANCE_AND_TEST_MATRIX.md).

Status of every task: **PLANNED**.

## 1. Objective and learner benefit

A student should always know where they are, what to do next, and how to get back. Today two bottom bars compete, the same destination has two names, and "back" can land on a copy of Home without its tabs. One hierarchy removes that confusion and gives back roughly 100 dp of screen height on every main screen.

## 2. Current behaviour

| Observation | Evidence | Class |
|---|---|---|
| Five tabs: الرئيسية (Home), خطتي (StudyPlans), فاحص (QuizList), مكتبتي (Sources), حسابي (Settings) | `src/navigation/MainTabNavigator.tsx:44-50,85-89` | code-supported |
| AppShell shows `CharacterBottomBar` (96 dp, floating, absolute) by default; all five tab screens use the default, so on every tab the character bar floats above the tab bar | `AppShell.tsx:36,99-112`; `HomeScreen.tsx:134`, `StudyPlansScreen.tsx:60`, `QuizListScreen.tsx:51`, `SourcesScreen.tsx:93`, `SettingsScreen.tsx:43` | code-supported (visual stacking: hypothesis until screenshots) |
| The character bar offers Khota, Fahes and Rasheed. "فاحص" is both a tab (quiz list) and a character (Fahes hub screen); Plans and Khota both front study plans | `characters.ts`, `MainTabNavigator.tsx:48` | code-supported |
| The bar's active state never lights inside tabs, because the route names differ (`Quizzes` vs `QuizList`) | `characters.ts:80-102` | code-supported |
| Tab screens are also stack routes; `navigate("Home" / "Sources" / "QuizList" / "StudyPlans" / "Settings")` pushes a tab-less duplicate | `AppHeaderMenu.tsx:73`, `RasheedScreen.tsx:169`, `SubjectsSelectionScreen.tsx:168`, `QuizResultScreen.tsx:178,188`, `SourceDetailsScreen.tsx:69,222` | code-supported |
| The header menu lists 15 destinations (most are already tabs) plus an English "MVP Beta" badge | `AppHeaderMenu.tsx:68-108,187` | code-supported |
| CharactersHub is reachable only from the menu and duplicates the bar | `CharactersHubScreen.tsx` | code-supported |
| AI tasks start from a source or collection screen (SourceUse/CollectionUse), not from the character a student picked | `SourceUseScreen.tsx`, `CollectionUseScreen.tsx`, `LibraryCharacterActions.tsx` | code-supported |
| Kholasa and Sada are off (flags false, routes unregistered) | `featureFlags.ts:14,28-29`; `AppNavigator.tsx:98-111` | code-supported |

## 3. Target behaviour

### Decisions

These are recommendations with evidence. The owner can overrule them (see [D-list](DEPENDENCIES_AND_DECISIONS.md)).

#### Decision N-1: One bottom navigation surface

Remove the floating character bar from every screen and keep the tab bar. The characters live **inside** the tabs whose work they do.

| Alternative | For | Against | Verdict |
|---|---|---|---|
| A. Tabs only; characters become the identity of the tabs (recommended) | One surface; standard Android pattern; frees ~100 dp; tab labels can carry the character | Characters are less "always visible" | **Recommend** |
| B. Character bar only, with Home/Library/Account in a header | Character-first branding | Hides Library and Account; non-standard; 96 dp bar | Reject |
| C. Keep both, but hide the character bar on tab roots | Least code change | Still two navigation models; the bar reappears on pushed screens, so content jumps | Reject |

#### Decision N-2: Tabs map to jobs

The student's work becomes the tab structure. Each character becomes the face of a tab.

| Tab | Label (Arabic) | Character | Root content |
|---|---|---|---|
| Home | الرئيسية | Rasheed (guidance card) | Today's next step, continue-where-you-left, Rasheed advice |
| Plan | خطّتي · خُطى | Khota | Segmented: اليوم / الأسبوع / كل الخطط |
| Quizzes | اختباراتي · فاحص | Fahes | In-progress attempt first, then the quiz list; "اختبار جديد" |
| Library | مكتبتي | – | Subjects → collections → sources; upload |
| Account | حسابي | – | Profile, subscription, notifications, support, settings |

The tab label stays short: "خطّتي", "اختباراتي". The character name appears in the screen header subtitle and in the create action, for example "اطلب من فاحص اختبارًا".

#### Decision N-3: One "new task" entry per character

The current flow starts AI work from the source ("use this source with…"). The target keeps that entry and adds the character-first entry. Both converge on **one task form**: character → source scope → options → submit.

| Entry | Path |
|---|---|
| From a character | Quizzes tab → "اختبار جديد" → task form (Fahes) with a source picker |
| From a source | Library → source → "استخدم مع…" → task form with the source preselected |

### Target route map

```mermaid
graph TD
  Root{Bootstrap} -->|first launch| OB[Onboarding]
  Root -->|signed out| Auth[Auth stack]
  Root -->|needs setup| Setup[ProfileSetup → SubjectsSelection]
  Root -->|ready| Tabs
  subgraph Tabs[Tab bar]
    H[الرئيسية]
    P[خطّتي]
    Q[اختباراتي]
    L[مكتبتي]
    A[حسابي]
  end
  H --> RecD[RecommendationDetails]
  P --> PlanD[StudyPlanDetails] --> TaskD[StudyTaskDetails]
  Q --> QuizD[QuizDetails] --> Solve[QuizSolve] --> Result[QuizResult]
  L --> Coll[CollectionDetails] --> Src[SourceDetails]
  P & Q & H & Src --> Form[AITaskForm]
  Form --> Prog[AIJobProgress] --> PlanD & QuizD & RecD
  A --> Prof[Profile] & Sub[Subscription] & Notif[Notifications] & Supp[SupportTickets] & Set[Settings]
```

### Before and after

- **Before:** on the Quizzes tab, a student sees the quiz list, then the 96 dp character bar, then the tab bar. Tapping Fahes in the bar opens a different "Fahes" screen with a 220 dp hero and another list of the same quizzes.
  **After:** the Quizzes tab shows "تابع اختبارك" (continue your attempt) if one is in progress, then the list, with "اختبار جديد" in the header. There is one bar at the bottom.
- **Before:** from a quiz result, "عرض الاختبارات" pushes a second QuizList on the stack, without tabs. Back returns to the result.
  **After:** it switches to the Quizzes tab and pops the solving flow.
- **Before:** "مشروع" (project) appears only in Settings, and nothing else uses it.
  **After:** students see subjects; any project is handled server-side (D-03).

### Home priorities

**New student** (no plan and no quiz), top to bottom:
1. A welcome line with their name.
2. One primary action, "ارفع أول ملف دراسي" (upload your first study file).
3. A three-step explainer: upload → ask Khota for a plan → ask Fahes for a quiz.
4. An empty Rasheed card, "سأعطيك نصائح بعد أول اختبار".

**Returning student:**
1. "اليوم": up to 3 of today's tasks, with complete/skip.
2. "تابع": the in-progress quiz attempt or the active AI job.
3. Rasheed's latest advice (one card).
4. Quick links: new quiz, new plan, upload.

Remove the stat cards that show 0 on error (`HomeScreen.tsx:216-240`) and the English badge.

### Project and source context

Students pick **sources** from their Library, which is organized by subject and collection. The task form shows the selected scope as a removable chip row: "المصدر: الفيزياء – الفصل ٣". It never shows internal IDs. Project handling follows D-03.

## 4. Scope

In scope:
- the navigation structure
- character placement
- route de-duplication
- Home priorities
- the shared task-form entry
- the header menu
- V1 character boundaries

Out of scope:
- visual restyling (Phase 02)
- data fixes (Phase 03)
- the task form internals (Phase 05)
- Kholasa and Sada (deferred, D-02)
- English localization: the app is Arabic-first and RTL is forced (`App.tsx:23-28`)

## 5. Entry prerequisites

- MOB-P02-002 (RTL fix) merged. Otherwise screenshots taken for this phase are mirrored.
- MOB-P03-001/002 (list data) merged. Otherwise Home and the tabs show empty states that hide layout problems.

## 6. Tasks

| ID | Task | Effort |
|---|---|---|
| MOB-P01-001 | Change the `AppShell` default to `showCharacterBar = false`, then delete `CharacterBottomBar` and its height constant once no screen opts in. Keep the thumbnails for the tab-root headers | S |
| MOB-P01-002 | Remove the bar padding and absolute overlay from AppShell, which also resolves F-24 for support screens | S |
| MOB-P01-003 | Merge character hubs into tabs. Khota content (today/week/plans) goes into the Plan tab with a segmented control. Fahes content goes into the Quizzes tab. Rasheed goes into Home (card) and the Recommendations list. Retire `KhotaScreen`/`FahesScreen` as standalone routes, with redirects (below) | M |
| MOB-P01-004 | Remove `CharactersHub` and the header-menu entries for tab destinations. The menu keeps About, privacy, terms, theme and logout. Remove "MVP Beta" | S |
| MOB-P01-005 | De-duplicate routes. Remove the stack copies of Home/StudyPlans/QuizList/Sources/Settings. Add `navigateToTab(tab, screen?)` (proposed `src/navigation/navigateToTab.ts`), and replace every `navigate("<tab route>")` with it. Add a lint rule (`no-restricted-syntax` on those literals) | M |
| MOB-P01-006 | Rebuild the Home sections in the priority order above (layout spec in [02 §Home](02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md#home)) | M |
| MOB-P01-007 | Route both task entries to one `AITaskForm` route (proposed). SourceUse and CollectionUse become thin redirects to it with a preselected scope | M (shared with MOB-P05-003) |
| MOB-P01-008 | Back behaviour. Android Back on a tab root other than Home goes to Home; on Home it exits. After `AIJobProgress` → result, Back returns to the tab root, not to the progress screen (`navigation.reset` with the tab + result) | S |
| MOB-P01-009 | Update `navigation/types.ts`: remove the unregistered and retired routes, so stray `navigate` calls fail typecheck (Kholasa/Sada stay typed only behind a separate `DeferredRoutes` type) | S |

### Redirects during migration

For one release, keep the `Khota`/`Fahes`/`Rasheed`/`CharactersHub` route names registered as tiny screens that immediately `navigateToTab`. This avoids breaking notifications or stored navigation state. Delete them in the next release.

## 7. Affected modules

- **Existing:**
  - `src/navigation/{MainTabNavigator,AppNavigator,RootNavigator,types}.tsx`
  - `src/components/layout/{AppShell,AppHeaderMenu,HeaderActions}.tsx`
  - `src/components/characters/CharacterBottomBar.tsx` (to be deleted)
  - `src/features/characters/*`
  - `src/features/home/screens/HomeScreen.tsx`
  - the tab root screens
- **Proposed:** `src/navigation/navigateToTab.ts`; `src/features/aiJobs/screens/AITaskFormScreen.tsx` (with Phase 05).

## 8. UI, copy and accessibility

- Tab labels are Arabic and at most 7 characters visible at font scale 1.3, with icons and `tabBarAccessibilityLabel`, e.g. "خطّتي، خطط المذاكرة مع خُطى".
- Header subtitle for character tabs: "مع خُطى", "مع فاحص".
- Empty Plan tab: "لا توجد خطة بعد. ارفع ملفًا واطلب من خُطى خطة تناسب وقتك." Primary button: "خطة جديدة".
- Screen-reader order: header → primary action → content → tab bar.

## 9. Contracts

None. This is navigation only.

## 10. Tests

| Task | Test |
|---|---|
| P01-001/002 | Jest: AppShell renders no character bar by default, and bottom padding equals the safe-area inset only (MOB-AT-010) |
| P01-005 | Jest: `navigateToTab` dispatches `navigate("MainTabs",{screen})`; lint rule rejects `navigate("Home")` |
| P01-003/008 | Maestro `11-navigation.yaml` (proposed): open each tab → push a detail → Back → same tab root; from a quiz result, "عرض الاختبارات" lands on the Quizzes tab with the tab bar visible (MOB-AT-011, -012) |
| P01-006 | Screenshot set: Home new and returning student at 360×640 and 412×915 (MOB-AT-013) |

## 11. Acceptance criteria

- **Given** any tab root, **when** it is shown, **then** exactly one bottom navigation bar is visible.
- **Given** a quiz result, **when** the student taps "عرض الاختبارات", **then** the Quizzes tab is shown with the tab bar, and Back exits to Home rather than to the result.
- **Given** a 360×640 dp screen at font scale 1.3, **when** Home loads for a returning student, **then** today's first task and its complete action are visible without scrolling.
- **Given** the header menu, **when** opened, **then** it contains no destination that is also a tab, and no English text.

## 12. Risks and rollout

- **Muscle memory:** existing testers know the bar. Mitigate with a one-time coach mark on the Plan and Quizzes tabs; the code already has `CoachMark`.
- **Notifications that deep-link to retired routes:** mitigated by the one-release redirect screens.
- **Rollback:** each task is its own commit. Restoring `showCharacterBar = true` brings the bar back without other changes.

## 13. Effort and dependencies

M overall (about 1–2 weeks for one engineer, assuming Phase 02 RTL and Phase 03 data are done). P01-001/002/004/009 can start in parallel with Phase 03. P01-007 is shared with Phase 05. Confidence is high on the structure and medium on the final Home content, which needs student feedback.

## 14. Exit gate

- [ ] One bottom bar on every screen (planned)
- [ ] No duplicate tab routes; lint rule active (planned)
- [ ] Home priorities implemented and screenshot-verified (planned)
- [ ] Back behaviour verified with Maestro on the emulator (planned)

## 15. Handoff prompt

> Implement Phase 01 from `docs/mobile-professionalization/01_PRODUCT_NAVIGATION_AND_SCOPE.md` in `D:\baraaq\code\current\Baraq-App`. Confirm MOB-P02-002 and MOB-P03-001/002 are merged first. Work task by task, one commit each, keeping typecheck, lint and tests green. Do not restyle components (Phase 02) or change API code (Phase 03). Do not expose Kholasa or Sada. Attach before/after screenshots for each tab.
