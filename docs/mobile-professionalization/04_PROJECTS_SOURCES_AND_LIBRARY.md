# Phase 04: Projects, sources and library

Part of the [mobile professionalization plan](README.md). Shared references: [API matrix](FEATURE_AND_API_MATRIX.md), [screen matrix](SCREEN_AND_ROUTE_MATRIX.md), [decisions](DEPENDENCIES_AND_DECISIONS.md), [acceptance matrix](ACCEPTANCE_AND_TEST_MATRIX.md).

Status of every task: **PLANNED**.

## 1. Objective and learner benefit

A student's study material is the input to everything the app does. They should be able to add a file, see when it is ready, and choose exactly what an AI task will read. Today uploads probably arrive without their file (F-03), status never refreshes, and projects are an island nothing connects to.

## 2. Current behaviour

| Area | State | Evidence | Class |
|---|---|---|---|
| Upload request | `FormData` posted through an axios instance whose default `Content-Type` is `application/json`. Axios then serializes the form to JSON and the file part is lost | `apiClient.ts:32-35`; `sourcesApi.ts:47-67` | hypothesis (strong) |
| Upload limits | 25 MB, type allow-list, checked at pick and at submit; global 20 s timeout; no progress, cancel or background handling | `sourceFormatters.ts:5,58`; `constants.ts:2`; `SourceUploadScreen.tsx:80-116,215` | code-supported |
| Processing status | A badge only; never refreshes; manual "معالجة المصدر" for uploaded or failed sources; raw `processing_error` shown | `SourceDetailsScreen.tsx:37,176,193` | code-supported |
| Preview and open | Extracted text preview; "Open file" shows "سيتوفر قريبًا" and ignores `featureFlags.openSourceFile` | `SourceDetailsScreen.tsx:80,167` | code-supported |
| Scope for AI | One source (SourceUse) or a whole collection (CollectionUse); no multi-select; `use-with-*` mutations are dead code | `SourceUseScreen.tsx`, `CollectionUseScreen.tsx`; `sourcesQueries.ts:174-204` | code-supported |
| Library list | Collections called without params (page 1 only); sources paged with Prev/Next; one error state for both sections | `SourcesScreen.tsx:77,114-120,248-270` | code-supported |
| Collection delete | The alert text is developer wording and admits the server behaviour for contained sources is unknown | `CollectionDetailsScreen.tsx:42` | code-supported |
| Project context | None. Projects appear only in Settings. Nothing carries a project into uploads or AI jobs | `ProjectDetailsScreen.tsx:142`; `aiJob.types.ts:62-70` | code-supported |
| Project screens | Invalid colour token string as a raw colour; undebounced search; `void mutateAsync` unhandled rejections; post-delete refetch of a 404 | `ProjectsScreen.tsx:44,139`; `ProjectDetailsScreen.tsx:161,170`; `projectsQueries.ts:93` | code-supported |
| Edit flows | `replace` into Details leaves duplicates in the stack | `CollectionEditScreen.tsx:66`; `ProjectEditScreen.tsx:58` | code-supported |
| Library re-organization | No client flow moves or re-files sources. Collection deletion effects on contained sources are unconfirmed | grep; D-03 | code-supported / hypothesis |

## 3. Target behaviour

- **Before:** the student picks a 12 MB PDF and waits; the request carries JSON, not a file, or times out at 20 s on a slow connection. The source appears "uploaded" and stays that way.
  **After:** the PDF uploads as multipart with a visible progress bar and a Cancel button. The source card then shows "قيد المعالجة…" and refreshes itself until "جاهز" or "فشلت المعالجة: {Arabic reason}".
- **Before:** a student wants a quiz from two chapters in different collections and can only choose one source or a whole collection.
  **After:** the source picker lets them tick several sources, within the backend's maximum, and shows only ready ones as selectable.
- **Before:** deleting a collection warns "تأكد من سلوك الباك…".
  **After:** the dialog states what is deleted ("سيُحذف المجلد «{name}». ملفاتك لن تُحذف.") according to the confirmed backend rule, or the action is withheld until it is confirmed.

### Library structure

Library root = subjects as top-level groups, each containing collections and loose sources. A source belongs to at most one collection (the backend has `collection` on a source; confirm that a source can exist without one). A search box and a status filter ("جاهز / قيد المعالجة / فشل") sit above the list.

### Project and source context

Per D-03 (recommended option 1): students do not see projects. Mobile sends the project the server assigns. Until D-03 and B-04 are decided, this phase adds no project UI and leaves the existing Projects screens reachable from Settings as an advanced entry (tidied, not extended).

## 4. Scope

In scope:
- upload correctness and UX
- processing status
- source and collection screens
- the multi-source picker (shared with Phase 05)
- list pagination
- project screens cleanup
- empty and error states

Out of scope:
- in-app document viewing
- offline source storage
- sharing
- OCR
- classroom library (a separate backend domain)

## 5. Entry prerequisites

- Phase 03 MOB-P03-001/002 (list data) and MOB-P03-012.
- D-03 for MOB-P04-004.
- Backend facts to confirm in the code first (no change assumed): the maximum number of sources per AI task, and the source statuses (`apps/sources/models.py`).

## 6. Tasks

| ID | Task | Effort |
|---|---|---|
| MOB-P04-001 | **Prove and fix the upload content type.** Write a test against a local backend that uploads a small PDF and asserts the stored file size. Remove the JSON default for `FormData` (set `Content-Type` to `undefined` per request so the runtime adds the boundary). This test must fail first if the hypothesis is true | S |
| MOB-P04-002 | Upload UX. Per-request timeout (proposed 120 s) and `onUploadProgress`; a real progress bar; a Cancel button using `AbortController`; no automatic retry; keep the form on failure; Arabic size message "ميغابايت" | M |
| MOB-P04-003 | Status refresh. Poll source detail every 5 s while `processing`, with back-off to 15 s, stopping on a terminal status or when the screen is unfocused. List cards poll only visible processing items (or refetch on focus). Map statuses to Arabic with a safe fallback; map `processing_error` to friendly text | M |
| MOB-P04-004 | Project handling per D-03 and B-04: if the server inherits a project from the source, change nothing in the payload; if a default project is required, send it. Tidy the Projects screens: fix the invalid colour token, debounce search, handle rejected mutations, remove (not invalidate) deleted detail queries, remove duplicate Details from the stack after edit | M |
| MOB-P04-005 | "Open file": enable it only if the backend serves an authenticated file route to students (`student-sources/{id}/download/` exists in the contract); download with the Bearer token to the cache and open with the system viewer; otherwise remove the button. No "coming soon" placeholders | M |
| MOB-P04-006 | Pagination. Collections and sources use `useInfiniteQuery` (page size 20); the library shows each section's own loading and error states; search is debounced (300 ms) | M |
| MOB-P04-007 | Collection and source flows: edit navigates back instead of `replace`; delete invalidates collection detail, sources and counts; the delete dialog states the confirmed server behaviour; remove the "stale embedded sources" fallback | S |
| MOB-P04-008 | **Multi-source picker** (component `SourcePicker`, proposed `src/features/sources/components/SourcePicker.tsx`): subject filter, search, ready-only selection, a maximum from the backend rule, a chip row summary. Used by the Phase 05 task form. Delete the dead `use-with-*` mutations | M |
| MOB-P04-009 | Interrupted uploads: if the app is backgrounded during an upload, keep the form and show "توقّف الرفع. أعد المحاولة." (no silent resume, because a background-capable upload needs a native task, which is out of scope) | S |

## 7. Affected modules

- **Existing:**
  - `src/features/sources/{api,components,screens,utils}`
  - `src/features/projects/*`
  - `src/services/api/apiClient.ts`
  - `src/config/constants.ts`
- **Proposed:** `src/features/sources/components/SourcePicker.tsx`; a processing-status hook `useSourceProcessingPoll`.

## 8. UI states, copy and accessibility

| State | Arabic copy |
|---|---|
| Picking | "اختر ملفًا (PDF أو Word أو نص أو صوت) حتى ٢٥ ميغابايت" (the types follow the backend allow-list) |
| Uploading | "جارٍ رفع الملف… ٤٢٪" with a cancel button "إلغاء الرفع" |
| Processing | "نجهّز ملفك للدراسة. يمكنك المتابعة؛ سنُعلمك عند الجاهزية." |
| Ready | "جاهز للاستخدام" |
| Failed | "تعذّرت معالجة الملف. جرّب ملفًا آخر أو أعد المحاولة." (+ "إعادة المعالجة") |
| Too large | "حجم الملف أكبر من المسموح (٢٥ ميغابايت)." |
| Unsupported | "نوع الملف غير مدعوم." |
| Empty library | "مكتبتك فارغة. ارفع أول ملف دراسي لتبدأ." |

The upload percentage is **real**, from `onUploadProgress`. This is the one place a percentage is correct to show. Progress and status text use polite live regions. Pickers use `AppChoiceChip` semantics from Phase 02.

## 9. Contracts and owners

| Change | Owner |
|---|---|
| Multipart upload | mobile |
| Source statuses and the maximum number of sources per task | read from backend code; mobile follows |
| `download/` for students | confirm the permission in `apps/sources/views.py`; backend if missing |
| Project inheritance / default project | backend (B-04) |
| Deleting a collection's effect on its sources | backend to confirm and document |

## 10. Tests mapped to tasks

| Task | Verification |
|---|---|
| P04-001 | Integration test against a local backend: the uploaded file's stored size equals the local size (MOB-AT-040); request capture shows `multipart/form-data` with a boundary |
| P04-002 | Unit: progress callback maps to state; abort cancels and shows the cancel state (MOB-AT-041) |
| P04-003 | Unit with fake timers: polling stops on terminal status and on blur (MOB-AT-042) |
| P04-006 | Unit: second page loads; one section failing does not hide the other (MOB-AT-043) |
| P04-008 | Unit: unready sources are not selectable; the maximum is enforced; chips remove items (MOB-AT-044) |
| Device | Upload a 20 MB file on throttled network (emulator) and cancel it; background mid-upload (MOB-AT-045) |

## 11. Acceptance criteria

- **Given** a 5 MB PDF, **when** the student uploads it to a local backend, **then** the stored file has the same size and the source appears with a status.
- **Given** a source in `processing`, **when** the student leaves its screen open, **then** the status updates to ready without manual refresh, and polling stops.
- **Given** an upload in progress, **when** the student taps cancel, **then** the request is aborted and the form remains with their input.
- **Given** a library with 45 sources, **when** the student scrolls, **then** all load in pages and the filter applies across pages.

## 12. Risks, rollout and rollback

- **Timeout choice (120 s)** is an assumption; confirm against the 25 MB limit and the proxy limits. Note that the server side accepts up to 50 MB in code, and the public proxies were raised to 54 MiB in a separate deployment change. The mobile limit stays 25 MB until the owner chooses otherwise.
- Polling adds load: poll only while a screen is focused and the app is active.
- Rollback: per commit; P04-001 is independent of the UI.

## 13. Effort and dependencies

M–L, about 2 weeks. P04-001 first, since it may be the cheapest and biggest win. P04-008 is shared with Phase 05. Confidence: medium until P04-001 is run.

## 14. Exit gate

- [ ] Upload integrity test passes against a local backend (planned)
- [ ] Status refresh and cancel verified on the emulator (planned)
- [ ] The picker is used by the task form (with Phase 05) (planned)
- [ ] No developer wording in library or project screens (planned)

## 15. Handoff prompt

> Implement Phase 04 from `docs/mobile-professionalization/04_PROJECTS_SOURCES_AND_LIBRARY.md` in `D:\baraaq\code\current\Baraq-App`. Start with MOB-P04-001: write the failing upload-integrity test first. Use a local backend with synthetic files; never upload real learner documents. Do not add a project switcher; wait for D-03. One commit per task; keep typecheck, lint and Jest green.
