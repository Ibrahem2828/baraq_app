# Phase 02: Design system and screen standards

Part of the [mobile professionalization plan](README.md). Component decisions live in the [migration map](DESIGN_COMPONENT_MIGRATION_MAP.md); this file defines the standards and the order of work.

Status of every task: **PLANNED**.

## 1. Objective and learner benefit

Arabic text should read correctly, controls should sit where an Arabic reader expects them, and every screen should behave the same way while loading, failing, or empty. Students should never see developer notes or raw server data.

## 2. Current behaviour

| Area | State | Evidence | Class |
|---|---|---|---|
| Tokens | Complete light, dark and "fire" palettes; spacing 4–40; radii; typography sizes 12–40; motion tokens | `src/theme/*` | code-supported |
| Direction | RTL is mirrored twice: `getDirectionalRow()` → `row-reverse` on 198 sites, and `getTextAlign()` → `right` under forced native RTL | `src/config/rtl.ts:18-19`; screenshot `D:\baraaq\docs\expo-android-qa-20261206\final-registration.png` | code-supported + historical |
| Arabic font | None bundled (`fonts.ts` maps to System; `assets/fonts` empty); letterSpacing -0.4/+0.3 applied to all text | `src/config/fonts.ts`, `typography.ts`, `AppText.tsx:54` | code-supported |
| Font scaling | No `maxFontSizeMultiplier` anywhere; an 11 dp label in the character bar | grep; `CharacterBottomBar.tsx:97` | code-supported |
| Dark mode | Works via `useAppTheme` (76 files); does not follow OS changes after first launch; 8 hard-coded hex values and shadows stay light | `themeStore.ts:11`; [migration map](DESIGN_COMPONENT_MIGRATION_MAP.md) | code-supported |
| Duplicate components | 11 overlapping pairs, 9 dead components or hooks, unused `lottie-react-native` | [migration map](DESIGN_COMPONENT_MIGRATION_MAP.md#decisions) | code-supported |
| Shell | Double entrance animation; bottom inset only for scroll screens; double top inset with native headers (hypothesis) | `AppShell.tsx`, `AppScreen.tsx:40-99` | code-supported / hypothesis |
| Feedback | 11 `Alert.alert`, one static inline toast, no queue | grep | code-supported |
| Internal text | Raw JSON, server errors, MIME types, statuses, roles, "الباك", "MVP Beta", "Baraq Home", "Design System Preview" | audit F-08 | code-supported |
| Character art | 220 dp hero on every character screen; 156 dp art in empty and error states | `CharacterHeroCard.tsx:46-52`, `AppEmptyState.tsx:42` | code-supported |
| Reduced motion | Respected through `useReducedMotion` (AccessibilityInfo + in-app toggle) | `src/design/motion/useReducedMotion.ts` | code-supported |

## 3. Target behaviour

### Standards

**Direction**
- Native RTL does the mirroring. Code uses `row`, `start`/`end`, and `textAlign: "auto"` (or one documented helper).
- Icons carry logical meaning: `back`, `next`, `previous`, `disclosure`. `AppIcon` mirrors them.
- Latin fragments (emails, formulas, codes, numbers with units) render in an LTR span through `writingDirection: "ltr"` on the inner `Text`.

**Typography**
- One bundled Arabic family (D-04) with a Latin companion.
- `letterSpacing: 0` for Arabic.
- Line height at least 1.5× for body text.
- `maxFontSizeMultiplier`: body 1.6, labels and buttons 1.4, tab labels 1.3.
- No fixed sizes outside the theme.
- Numbers: use Western Arabic digits (0–9) in data, to match the server and avoid mixed digits. This is a recommendation; confirm with the owner.

**Spacing and touch**
- Minimum touch target 48 dp (Android guidance); the current `AppIconButton` is 44 dp.
- Content padding 16 dp.
- Section gap 24 dp.

**Colour**
- Every colour comes from a theme token. No hex literals outside `src/theme`.
- Follow OS dark/light changes unless the user picked explicitly.
- Contrast is at least 4.5:1 for text and 3:1 for icons and borders, on both themes.

**Screen shell**
- `AppShell` is the only app-screen container.
- It owns safe-area edges (it does not add a top edge when a native header exists), keyboard avoidance (`behavior="height"` on Android, `"padding"` on iOS), pull-to-refresh, and a single entrance animation.

**States.** Every data screen implements all six states, using the shared components:

| State | Component | Rule |
|---|---|---|
| Loading (first load) | `BaraqSkeleton` shaped like the content | No full-screen spinner except bootstrap and blocking submits |
| Refreshing | `RefreshControl` | Content stays visible |
| Empty | `AppEmptyState` (compact art) | Explains why and offers the next action |
| Error | `AppErrorState` | Arabic message per `AppError.code`; "إعادة المحاولة"; never server text or IDs |
| Offline | `OfflineBanner` + cached content; `BaraqOfflineState` only with no cache | "أنت غير متصل. نعرض آخر نسخة محفوظة." |
| Success / feedback | `AppToast` (proposed) | Polite live region; 4 s; one at a time |

**Dialogs.** `Alert.alert` only for destructive or irreversible actions. Its title is a question and its buttons are verbs:

> "إلغاء المهمة؟" — "سيتوقف إعداد الاختبار ولن تُخصم المحاولة إن لم تكتمل." [تراجع] [إلغاء المهمة]

The credit wording in this example must match the backend's settlement rule; verify it in Phase 05.

**Forms**
- Labels above fields.
- An error under the field, in the field's colour, announced with `accessibilityLiveRegion`.
- The submit button is disabled while pending and shows progress inside the button.
- Never clear the user's input on error.

**Character art**
- The compact hero (≤ 120 dp) is the default on screens that have a primary action.
- Art is decorative (`accessible={false}`), except where it is the only content.

### Representative layouts

The wireframes are written in reading order; RTL places start on the right.

<a id="home"></a>
**Home (returning student), 360×640 dp**

```text
┌ Header: "مرحبًا، سارة"                       [🔔] ┐
│ ── اليوم ──────────────────────────── عرض الكل › │
│ ☐ مراجعة الفصل ٣ – فيزياء · ٢٥ د   [تم] [تخطٍّ] │
│ ☐ حلّ ١٠ أسئلة – كيمياء · ١٥ د      [تم] [تخطٍّ] │
│ ── تابع ─────────────────────────────────────── │
│ [فاحص] اختبار الفصل الثاني – ٤/١٠ أسئلة  [متابعة]│
│ ── نصيحة رشيد ──────────────────────────────── │
│ ركّز على أسئلة القوانين؛ أخطأت في ٣ من ٤.  [التفاصيل]│
└ Tabs: الرئيسية · خطّتي · اختباراتي · مكتبتي · حسابي ┘
```

New student: the "اليوم" section is replaced by a card holding "ارفع أول ملف دراسي" (primary) and a 3-step explainer. The Rasheed card says "سأعطيك نصائح بعد أول اختبار".

**Source picker (inside the task form)**

```text
┌ Header: "اختر المصادر"                  [تم (٢)] ┐
│ [🔍 ابحث في مكتبتك]                               │
│ المادة: [الكل ▾]                                  │
│ ▸ الفيزياء – الفصل ٣   (٤ ملفات)   ☐ اختيار الكل   │
│    ☑ ملخّص المحاضرة.pdf     جاهز                  │
│    ☐ تمارين.pdf            قيد المعالجة (معطّل)    │
│ ▸ الكيمياء (٢ ملفات)                               │
└ Footer: "المختار: ٢ من ١٠ كحد أقصى"                 ┘
```

Sources that are not ready are visible but disabled, with their reason. The maximum comes from the backend's `too_many_sources` rule; Phase 05 confirms the number.

**Character request form (Fahes)**

```text
┌ Header: "اختبار جديد · مع فاحص"                  ┐
│ المصادر: [ملخّص المحاضرة ✕] [+ إضافة]            │
│ النطاق: (•) كل المحتوى  ( ) فصول محددة: [___]     │
│ عدد الأسئلة: [ ١٠ ▾ ]   الصعوبة: [متوسط ▾]        │
│ أنواع الأسئلة: [✓ اختيار من متعدد] [  صح وخطأ ]   │
│ ملاحظة لفاحص (اختياري): [_______________] ٠/٥٠٠   │
│ الرصيد: يتبقى لك ٧ طلبات هذا الشهر               │
└ [ اطلب الاختبار ]  (disabled until valid / while sending) ┘
```

Only controls the backend accepts are shown. Phase 05 maps each one to a contract field.

**AI progress**

```text
┌ Header: "يُعِدّ فاحص اختبارك"                      ┐
│ ● تم استلام الطلب   ● قراءة المصادر   ○ إنشاء الأسئلة│
│ ○ التحقق   ○ الحفظ                                 │
│ "يمكنك مغادرة هذه الشاشة؛ سنُعلمك عند الانتهاء."    │
│ [إلغاء المهمة]                                     │
└───────────────────────────────────────────────────┘
completed → [افتح الاختبار]  + "هل كانت النتيجة مفيدة؟ [نعم] [لا]"
failed    → reason in Arabic + [حاول مرة أخرى] (re-submits with force) + [رجوع]
```

There are no percentages, and no raw payload.

**Quiz solving**

```text
┌ Header: "سؤال ٤ من ١٠"            ⏱ ١٢:٣٠  [إنهاء] ┐
│ ▓▓▓▓░░░░░░  (answered count, not time)            │
│ ما وحدة قياس الشغل؟                                │
│ ( ) نيوتن   (•) جول   ( ) واط   ( ) باسكال          │
│ "تم حفظ إجابتك" (subtle, after the server confirms) │
└ [السابق]                              [التالي]      ┘
```

On the last question the primary button becomes "تسليم الاختبار" and opens a confirmation that lists unanswered questions.

**Plan details**

```text
┌ Header: "خطة مراجعة الفيزياء"              [⋯]    ┐
│ ١٢ مهمة · أنجزت ٥ · حتى ٢٠ ديسمبر                │
│ [اليوم] [هذا الأسبوع] [الكل]                       │
│ الأحد ١٥ ديسمبر                                   │
│  ✓ مراجعة الفصل ١ · ٢٠ د                           │
│  ☐ تمارين الفصل ٢ · ٣٠ د          [تم] [تخطٍّ]       │
│ (no "edit later" placeholder button)              │
└───────────────────────────────────────────────────┘
```

### Visual QA protocol

The same 12 screens are captured in each of these configurations:

| Dimension | Values |
|---|---|
| Size | 360×640 dp (`baraq_test` AVD with display size changed, or a small device) and 412×915 dp |
| Font scale | 1.0 and 1.3 (plus 1.6 for Home, the task form and quiz solving) |
| Theme | light and dark |
| Navigation mode | gesture and 3-button (one device) |

The screens are: Login, Register, Home (new), Home (returning), Plan tab, Quizzes tab, Library, Source details, Task form, AI progress, Quiz solve, Quiz result.

Each capture goes into `docs/release/evidence/<version>/visual/` (proposed) with the name `<screen>-<size>-<scale>-<theme>.png`. A reviewer compares them against the wireframes above and checks:
- start-side alignment of headings and labels;
- the primary action visible without scrolling at scale 1.3 (Home, task form, quiz solve);
- no clipped Arabic;
- no English UI strings;
- no IDs.

## 4. Scope

In scope:
- the RTL helpers
- fonts and typography
- tokens hygiene
- component consolidation
- shell behaviour
- state components
- toasts and dialogs
- removal of internal text
- accessibility semantics of shared components
- the visual QA protocol

Out of scope:
- navigation structure (Phase 01)
- data behaviour (Phase 03+)
- new illustrations

## 5. Entry prerequisites

- D-04 (typeface) for MOB-P02-007.
- An emulator with the screenshot baseline captured **before** MOB-P02-002 lands.

## 6. Tasks

| ID | Task | Effort |
|---|---|---|
| MOB-P02-001 | Delete the dead components and hooks listed in the [migration checklist](DESIGN_COMPONENT_MIGRATION_MAP.md#retirement-checklist) | S |
| MOB-P02-002 | **Fix the RTL double reversal**: change `getDirectionalRow` and `getTextAlign`, update the test mock, map icons to logical names in `AppIcon`, replace the physical offsets. Capture before/after screenshots of all 12 QA screens | M |
| MOB-P02-003 | Replace the 8 hard-coded colours and the static shadow colour with tokens; follow OS appearance changes (`Appearance.addChangeListener`) unless the user chose a theme | S |
| MOB-P02-004 | AppShell: single entrance animation; no top safe-area edge under a native header | S |
| MOB-P02-005 | AppShell: bottom inset and keyboard avoidance for non-scroll screens; remove nested ScrollViews in ForgotPassword, ResetPassword, AIJobProgress and Subscription | S |
| MOB-P02-006 | Move `BaraqSectionHeader` to `ui/SectionHeader`, with a re-export for one release | S |
| MOB-P02-007 | Bundle the Arabic font (D-04); set `letterSpacing` to 0; add `maxFontSizeMultiplier` per variant; remove fixed font sizes | M |
| MOB-P02-008 | `CharacterHeroCard size="compact"` (≤ 120 dp) as the default; full size only for empty character states | S |
| MOB-P02-009 | Loading rule: skeletons for list and detail screens; `AppLoading` only for blocking waits. Apply it to screens that use spinners for lists | S |
| MOB-P02-010 | `AppEmptyState`/`AppErrorState` compact art (96 dp) inside cards; error copy chosen from `AppError.code`, with server text kept only in `reportError` | S |
| MOB-P02-011 | `AppToast` with a queue, timeout and live region; move the non-destructive `Alert.alert` uses to it | M |
| MOB-P02-012 | `AppChoiceChip` (role, per-option label, `selected` state, 48 dp). Fix `BaraqSelectableCard` state placement, the 3 unlabelled Pressables and the onboarding pager labels | M |
| MOB-P02-013 | Remove internal and developer text from learner UI: the raw JSON result, `processing_error`, MIME, status/role/category codes (via label maps with an Arabic fallback "غير معروف"), "الباك" wording, "MVP Beta", "Baraq Home", "Design System Preview"; Latin "MB"/"PDF"/"25MB" → "ميغابايت" or kept as LTR spans where they are true file types | M |

## 7. Affected modules

- **Existing:**
  - `src/config/rtl.ts`
  - `src/theme/*`
  - `src/config/fonts.ts`
  - `src/components/ui/*`, `src/components/layout/AppShell.tsx`
  - `src/design/components/*`
  - `src/components/forms/*`
  - the screens named in the audit for F-08 and F-23
- **Proposed:** `ui/AppToast.tsx`, `ui/AppChoiceChip.tsx`, `ui/SectionHeader.tsx` (moved), and `src/assets/fonts/*`.

## 8. Copy examples

| Situation | Arabic copy |
|---|---|
| Generic error | "تعذّر تحميل البيانات. تحقّق من اتصالك ثم حاول مرة أخرى." |
| Server error 5xx | "حدث خلل عندنا. حاول بعد قليل." |
| Rate limited | "طلبات كثيرة خلال وقت قصير. انتظر {ثوانٍ} ثم أعد المحاولة." |
| Unknown status label | "غير معروف" (never the raw value) |
| Saved toast | "تم الحفظ" |
| Upload size | "الحد الأقصى لحجم الملف ٢٥ ميغابايت." |

## 9. Contracts

None.

## 10. Tests

| Task | Test |
|---|---|
| P02-002 | Unit: helpers return `row`/`auto`; screenshot comparison (protocol above) (MOB-AT-020) |
| P02-007 | Screenshot at scale 1.6: no clipping on the 12 screens (MOB-AT-021) |
| P02-010/013 | Unit: `AppErrorState` given a server message renders the code-based copy; grep CI check that rejects `JSON.stringify(` in `src/features/**/screens` and the literals "MVP Beta", "الباك" (MOB-AT-022) |
| P02-011 | Unit: toast queue order and timeout; accessibility live region present |
| P02-012 | Unit: `AppChoiceChip` exposes role and `selected`; TalkBack spot-check on the device (MOB-AT-023) |

## 11. Acceptance criteria

- **Given** Arabic UI on any screen, **when** rendered on a device, **then** headings, labels and list rows start at the right edge, and back/disclosure icons point the conventional RTL way.
- **Given** font scale 1.3 on a 360 dp-wide screen, **when** the task form opens, **then** the submit button is reachable and no label is clipped.
- **Given** any server error, **when** shown to the student, **then** the text is Arabic, from the copy table, and contains no IDs, English server text, JSON or MIME strings.

## 12. Risks and rollout

- **P02-002 changes every row in the app.** Land it alone, with full screenshot comparison. Rollback is a one-line revert of the helper.
- **Font bundling increases the app size** (about 200–400 KB per weight, an estimate). Use 3 weights at most.
- Removing `lottie-react-native` is a native change and needs a new binary (tracked in MOB-P08-010), not an OTA update.

## 13. Effort and dependencies

M–L, about 2–3 weeks for one engineer. P02-002 first, then P02-001, 003–006 and 013 in parallel. P02-007 waits on D-04. Confidence: high on the defects, medium on the exact typography values, which must be tuned on a device.

## 14. Exit gate

- [ ] RTL fix merged with before/after evidence (planned)
- [ ] No dead components; no hex outside the theme (planned)
- [ ] Font bundled, scaling bounded (planned)
- [ ] No internal or developer text in learner UI; CI grep check active (planned)
- [ ] Visual QA protocol run once on the emulator (planned)

## 15. Handoff prompt

> Implement Phase 02 from `docs/mobile-professionalization/02_DESIGN_SYSTEM_AND_SCREEN_STANDARDS.md` and `DESIGN_COMPONENT_MIGRATION_MAP.md` in `D:\baraaq\code\current\Baraq-App`. Start with MOB-P02-002 alone, capturing emulator screenshots before and after. Do not introduce a new UI library or a parallel component set; consolidate into `src/components/ui`. Do not change navigation or API behaviour. One commit per task, keeping typecheck, lint and tests green.
