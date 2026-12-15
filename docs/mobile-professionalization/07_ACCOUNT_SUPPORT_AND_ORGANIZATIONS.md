# Phase 07: Account, support and organizations

Part of the [mobile professionalization plan](README.md). Shared references: [API matrix](FEATURE_AND_API_MATRIX.md), [screen matrix](SCREEN_AND_ROUTE_MATRIX.md), [decisions](DEPENDENCIES_AND_DECISIONS.md), [acceptance matrix](ACCEPTANCE_AND_TEST_MATRIX.md).

Status of every task: **PLANNED**.

## 1. Objective and learner benefit

The Account tab is where students manage who they are, what they pay for, how to get help and how to leave. Each of those must be accurate and honest. Today the profile can half-save, legal pages contain placeholders, there is no way to delete an account, and usage figures go stale after every AI task.

## 2. Current behaviour

| Area | State | Evidence | Class |
|---|---|---|---|
| Profile | Raw `user.role` shown; counts fall back to 0 on error; the subject count uses `results.length` rather than `count` | `ProfileScreen.tsx:121-135` | code-supported |
| Edit profile | Two mutations in sequence (user, then profile); a failure on the second leaves the first applied | `EditProfileScreen.tsx:86-101` | code-supported |
| Profile and subjects setup | Dead-end empty state; no prefill when editing; empty catalog shown as an error; unhandled `mutateAsync` rejections; completion re-runs bootstrap | `ProfileSetupScreen.tsx:87-143`; `SubjectsSelectionScreen.tsx:148-168` | code-supported |
| Subscription | Plan and usage from `subscriptions/me/`; "MB" in Latin; limit shown without unit; nested ScrollView; not refreshed after AI jobs | `SubscriptionScreen.tsx:127,182`; `aiJobsQueries.ts:30-33` | code-supported |
| Notifications | First 30 only; result opening blocked when mark-read fails; list overlapped by the character bar | `NotificationsScreen.tsx:69,75-77` | code-supported |
| Support | Raw category; the same error shown twice; close without confirmation and its error not shown; the create response is typed as a detail | `SupportTicketsScreen.tsx:121`; `SupportTicketCreateScreen.tsx:95-98`; `SupportTicketDetailsScreen.tsx` | code-supported |
| Organization join | Preview then confirm; unknown statuses fall back to the raw English value; index keys | `JoinOrganizationScreen.tsx:12,70-71` | code-supported |
| Legal and about | Placeholder dates `[أدخل التاريخ هنا قبل النشر]`; "MVP Beta" | `PrivacyPolicyScreen.tsx:59`; `TermsScreen.tsx:65`; `AboutScreen.tsx:21` | code-supported |
| Account deletion | Route unregistered; the adapter always throws; the flag needs six env variables that appear in neither `eas.json` nor `.env.example`; backend `DELETE users/me/` exists without re-authentication | `service.ts:7-13`; `config.ts:6-17`; `apps/users/views.py:156-163` | code-supported |
| Settings | Logout confirmation exists; no deletion entry; the theme toggle is in the menu | `SettingsScreen.tsx:28-32` | code-supported |

## 3. Target behaviour

- **Before:** the student edits their name and grade; the grade save fails; the name has already changed and the screen shows an error.
  **After:** both changes are validated, saved in one flow with a clear result. If the second save fails, the screen says exactly which part was not saved and keeps the input.
- **Before:** the student cannot delete their account in the app.
  **After:** "حذف الحساب" in Account → Privacy, with a re-authentication step and a clear statement of what is deleted and what is kept, working end to end (needs B-02).
- **Before:** the usage bar says "12.4 MB / 50" and does not change after a quiz was generated.
  **After:** "الطلبات الذكية: ٧ من ١٥ هذا الشهر · التخزين: ١٢٫٤ ميغابايت من ٥٠٠" and the figures refresh when a job completes.

### Account tab layout

```text
┌ حسابي ───────────────────────────────────────────┐
│ [صورة] سارة أحمد · الصف الثاني عشر                 │
│ [تعديل الملف الشخصي]                               │
│ ── الدراسة ──                                      │
│  موادي · الاشتراك والاستخدام · الإشعارات (٣)        │
│ ── المساعدة ──                                     │
│  الدعم الفني · الانضمام إلى مؤسسة تعليمية           │
│ ── التطبيق ──                                      │
│  المظهر · الخصوصية · الشروط · عن التطبيق · الإصدار   │
│ ── الحساب ──                                       │
│  تغيير كلمة المرور · تسجيل الخروج · حذف الحساب       │
└───────────────────────────────────────────────────┘
```

Projects (advanced) stay reachable only per D-03.

### Subscriptions and usage

Show only what the server returns: plan name, the period, per-feature usage and limit with units, plus a statement of when usage resets if the server gives a date. No purchase flow in the app (the owner has not asked for in-app payments, and none exists in the contract). The subscription screen says "لإدارة اشتراكك تواصل مع الدعم" only if that is the real process; confirm with the owner.

### Notifications

Paginated, grouped "اليوم / سابقًا"; tapping marks read (best effort) and **always** navigates, even if marking fails; unknown notification types open the notification detail text and nothing else.

### Support

Categories and priorities come from labelled maps; a ticket detail thread; a close action with confirmation; errors once, near the action. No chat claims: replies arrive asynchronously, and the copy says "سنرد عليك هنا".

### Organization joining

Enter the invite code → preview card (organization name, class, role) → confirm. Known statuses are mapped to Arabic; unknown ones show "حالة غير معروفة". Codes are never logged.

### Account deletion

1. "حذف الحساب" → a screen that lists what is deleted (profile, sources, quizzes, plans, AI results; as confirmed with the backend) and what is retained (for example billing records, if any).
2. Re-enter the password.
3. A final confirmation with a typed word or a delay.
4. On success, clear the local session and show "تم حذف حسابك."

Until B-02 and the owner's policy answer exist, this stays **BLOCKED** and the route stays hidden. A deletion link outside the app (a web form) is the interim policy answer if the owner prefers; say so in the store listing.

### Future classroom capabilities

The backend contract also exposes class work, assignments, announcements and events (teacher/organization features). They are out of V1.1: no mobile contract review has been done, the dashboard covers staff use, and students joining an organization already works. Reconsider only with a concrete student benefit, a confirmed student-facing permission model and tests.

## 4. Scope

In scope:
- the Account tab
- profile and setup flows
- subscription and usage accuracy
- notifications
- support tickets
- organization joining
- legal and about content
- account deletion
- logout presentation

Out of scope:
- payments
- classroom features
- social features
- push notification infrastructure (separate: no FCM/APNs setup exists)

## 5. Entry prerequisites

Phase 03 (data and errors), Phase 02 (components). B-02 and the owner's policy answer for MOB-P07-006. X-03 (legal text) for MOB-P07-007.

## 6. Tasks

| ID | Task | Effort |
|---|---|---|
| MOB-P07-001 | Profile and edit: map role to Arabic (or hide it); use `count`; error states instead of zeros; combine the user and profile updates into one flow with partial-failure messages, or confirm a single backend endpoint | M |
| MOB-P07-002 | Setup screens: an honest skip; prefill on edit; empty catalog state; no unhandled rejections; end with `navigation.reset` (with Phase 03); double-attach guard on subject cards | S |
| MOB-P07-003 | Subscription: units in Arabic, limits with units, reset date, no nested scroll, refresh after jobs (with MOB-P05-007), an unavailable-plan state | S |
| MOB-P07-004 | Account tab: rebuild as the sections above; move the theme control here; show the app version and build (from `expo-constants`) | S |
| MOB-P07-005 | Notifications: pagination, grouping, always-navigate, unknown-type handling, unread count refresh | M |
| MOB-P07-006 | **Account deletion** end to end with B-02: register the route, implement the adapter against `DELETE users/me/` with re-authentication, set the flag and its configuration in `eas.json`, clear all local data on success. Without B-02, keep it hidden and record the store-policy impact | M (+B-02) |
| MOB-P07-007 | Legal and about: real dates and content from the owner (X-03); remove "MVP Beta"; add a data-retention statement consistent with `docs/release/PRIVACY_DATA_INVENTORY.md`; a support contact | S |
| MOB-P07-008 | Organization join: status map with fallback, stable keys, error states per backend code, no code logging | S |
| MOB-P07-009 | Support: label maps, one error display, close confirmation and its error, correct create response type, pagination | S |

## 7. Affected modules

- **Existing:**
  - `src/features/{profile,subjects,subscriptions,notifications,support,organizations,settings,accountDeletion}/*`
  - `src/features/auth/screens/ChangePasswordScreen.tsx`
  - `eas.json`
- **Proposed:** `src/features/settings/components/AccountSection.tsx`; label-map utilities in `src/utils/labels.ts`.

## 8. Contracts and owners

| Change | Owner |
|---|---|
| Re-authentication on `DELETE users/me/`; documented deletion/retention | backend (B-02) + owner |
| Real legal text | owner/legal (X-03) |
| Single profile update endpoint, if wanted | backend (optional) |
| Subscription reset date field, if absent | backend (check the serializer) |

## 9. Tests mapped to tasks

| Task | Verification |
|---|---|
| P07-001 | Unit: first call succeeds and second fails → one clear message, input kept (MOB-AT-070) |
| P07-003 | Unit: units and limits render in Arabic; query invalidated on a terminal job (with MOB-AT-054) |
| P07-005 | Unit: mark-read failure still navigates; the second page loads (MOB-AT-071) |
| P07-006 | Integration on a local backend: deletion removes the account and local state; a wrong password does not delete (MOB-AT-072) |
| P07-007 | CI grep: no `[أدخل` placeholder in `src/` (MOB-AT-073) |
| P07-009 | Unit: errors appear once; close needs confirmation (MOB-AT-074) |

## 10. Acceptance criteria

- **Given** a student whose profile update fails after the user update, **then** the screen says which part failed and keeps their input.
- **Given** a completed AI job, **when** the student opens Subscription, **then** usage reflects it without a manual refresh.
- **Given** a mark-read failure on a notification, **when** the student taps it, **then** the result still opens.
- **Given** deletion with a wrong password, **then** nothing is deleted and the student sees an error; **given** the right password, **then** the account is deleted and the app returns to the Login screen.
- **Given** the Privacy and Terms screens, **then** neither contains a placeholder.

## 11. Risks, rollout and rollback

- **Deletion is irreversible.** It ships only with the backend re-authentication and a local test run first; never test it on a real account.
- Store policy for account deletion varies by distribution channel; the owner's current channel is self-hosted APK. Confirm the requirement before the store step (Phase 09).
- Rollback: the deletion route is flag-gated.

## 12. Effort and dependencies

M–L, about 2 weeks excluding the backend and legal work. P07-001, 003, 004, 005, 008 and 009 are independent. Confidence: medium; deletion and legal depend on the owner.

## 13. Exit gate

- [ ] No placeholder or developer text in account screens (planned)
- [ ] Account deletion works, or is documented BLOCKED with its dependency (planned)
- [ ] Usage and unread counts stay current (planned)

## 14. Handoff prompt

> Implement Phase 07 from `docs/mobile-professionalization/07_ACCOUNT_SUPPORT_AND_ORGANIZATIONS.md` in `D:\baraaq\code\current\Baraq-App`. Do not enable account deletion without B-02 and a local test. Do not write legal text yourself; leave a tracked TODO that fails the CI grep until the owner supplies it. One commit per task; keep typecheck, lint and Jest green.
