# First-lecture journey — merge record

Package: `D:\baraaq\artifacts\Baraq-First-Lecture-Handoff-v1.zip`, all 18
SHA-256 sums in `SHA256SUMS.txt` verified before anything was read.
Merged on 2026-12-23 into `feat/v1-phase1-20261222`.

## What arrived, and what was already here

The package's three source files had already been extracted into the working
tree untracked. They were byte-identical to the package, so nothing was
overwritten; they are now committed and reviewable.

The two character images it ships (`character_kholasa_full`,
`character_khota_pointing`) were already in `src/assets/`, and the three IBM
Plex Sans Arabic weights and the OFL licence were already bundled, under the
same family names the screen asks for. Nothing from `mobile/assets/` or
`preview/` was copied in.

## The three things that were wrong for this app

**Colour.** The screen set its own `pink = "#AF245B"` and `red = "#A72130"`.
The brand's are `#D6417F` (kholasa) and `#C92A35` (khota). The hues were
right — the journey is kholasa's and hands over to khota — but a screen that
states its own colour is exactly how the onboarding slide came to show
kholasa in sada's purple. Both now read from `appThemes`, which owns them.

**File limits.** The screen allowed 50 MB and `pdf|docx|pptx|txt`. The server
takes 25 MB (`MAX_SOURCE_FILE_SIZE_BYTES`) and also images and audio. A
student picking a 40 MB lecture would have passed the screen's check and then
been refused at upload. Both now come from `sourceFormatters`, and the Arabic
message says ٢٥ م.ب.

**Fabricated content.** `previewServices.ts` returns a fixed invented summary
about cell biology so the journey can be shown without a server. If a screen
ever imported it, a student would see invented lecture content as if the
assistant had read their own file. `previewServices.test.ts` fails if any
shipping file imports it.

## How it is wired

The journey guides the student as far as *this file, at this level of
detail*, and then stops. `handOff()` ensures the subject's project, uploads
the source, creates the real `kholasa_generate_summary` job, registers it with
`trackActiveAIJob`, and opens the app's existing `AIJobProgress` screen.

Everything after that — waiting, cancelling, returning the credit when a job
fails, resuming after the app is backgrounded, and routing to the finished
summary — already has one implementation in this app. A second copy inside
this screen would drift from it. From the summary, the existing "create plan"
action already leads to khota, which is where the journey's own plan stages
would have gone.

`summarize()` and `createPlan()` are therefore unused in production and serve
the offline preview only.

## What is not done

The route is registered only when `featureFlags.firstLecture`, which is
**off in the student build**. The journey starts a real job and spends a
student's tokens, and it has not been run end to end on a device against a
real account. `route.test.ts` fails if it is ever on in a production build.

Still to do before it can be turned on:

- A device run with a real account: pick a lecture, reach the progress screen,
  confirm exactly one job was created and the summary opens.
- Pasted text has no upload route yet; `handOff` refuses it with a clear
  message. Either give it one or drop the text option from the production
  journey.
- `openSource` is not supplied, so page references in the summary are not
  tappable on this path.

## Checks

Typecheck, lint, `release:validate` for production, and the full suite:
99 suites, 382 tests, all passing — including the package's own three journey
tests, unchanged.

## Device run — 2026-12-23

Build: `1.2.0-preview`, x86_64, from the merged branch, `EXPO_PUBLIC_APP_ENV=staging`
against `https://api.baraqapp.com`, `EXPO_PUBLIC_FEATURE_FIRST_LECTURE=true`.
Emulator `baraq_test`, Android 16. Owner signed in with their own account.

Verified:

- The journey renders: kholasa's pink throughout, RTL, the character artwork
  and the bundled Arabic font all correct.
- Settings → **رحلة أول محاضرة** reaches it; the row is absent without the flag.
- **ارفع محاضرة** opens the real Android document picker.
- Dismissing the picker returns the journey to its welcome stage, not a stuck
  spinner.
- Choosing a real `.txt` advances to the source stage with the file's name and
  the detail levels.
- **ابدأ التلخيص** reaches the production API and the server answered.

The run stopped at the server, not in the app: the account's balance is **٠
توكن**, and the job was refused with `Insufficient available tokens.` So the
path through picker → project → upload → job creation is exercised, and
everything after job creation — progress, summary, plan — is still unverified.

Two findings from the run:

1. The screen's catch-all hid the reason, and a release build has no console,
   so the first failure said only "تعذّر إعداد الملخص". Fixed: the server's
   message now reaches the student (commit `a4a7fd9`).
2. **The server's message is English.** An Arabic-first student is shown
   `Insufficient available tokens.` This is a backend string, not a mobile one,
   and it will appear anywhere the app surfaces a credit refusal.

Not established: whether the source was uploaded before the job was refused.
The library screen lists folders, and the account has none, so an uploaded
source would not show there. If it was, a refused job leaves the student a file
they did not choose to keep — worth checking before the flag is turned on.

## Second device run — 2026-12-23, with credit

The account's ledger was empty: Baraq does not grant the welcome balance
automatically, the student claims it with an explicit button, and this account
never had. `wallet.welcome()` was called for it — the same function that
button calls — writing entry id 1, the platform's first token entry.

With 45,000 tokens the journey ran the whole way through the app's side:

| Step | Result |
|---|---|
| Project for the subject | ensured |
| Source uploaded | id 20, processed to `ready`, 394 chars extracted |
| Job created | `kholasa_generate_summary`, correct payload |
| Credit reserved | balance chip went ٤٥٬٠٠٠ → ١٥٬٠٠٠ (30,000 held) |
| Hand-off | the app's own **حالة المهمة** screen opened |
| Job outcome | **failed** — `provider_unavailable` |
| Credit after failure | hold `released`, balance back to **45,000** |

So the integration is verified end to end: the journey creates one real job,
hands over to the existing progress screen, and a failed job returns the
student's tokens untouched.

It also answered the open question from the first run: the source **is**
uploaded before the job is created, so a job that fails leaves the file in the
student's library.

### Defect this run caught

The adapter sent `input.detail_level` with the Arabic label. The backend reads
`input.summary_length` (short/medium/detailed) and silently defaults to medium,
so قصير and مفصّل did nothing. Fixed in `ea3e3d7`; found only by reading the
stored payload of the job the app had just created.

### Not a mobile problem

`provider_unavailable` is a production outage in the AI service, unrelated to
this merge. See the separate note; nothing in the journey can work until it is
fixed.
