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
