# Release Checklist

## Before Build

- Verify `.env` exists and has the correct `EXPO_PUBLIC_API_BASE_URL`
- Verify backend API base URL is reachable from the target environment
- Verify `frontend_api_contract.json` has not changed
- Run `npm ci` to prove `package-lock.json` is synchronized with `package.json`
- Verify `.easignore` excludes `node_modules/`, Expo export folders, build outputs, and local IDE files
- Verify `app.json` package identifiers and icon paths are valid
- Verify release assets exist:
  - `src/assets/icons/app_icon_1024.png`
  - `src/assets/icons/app_icon_adaptive_foreground.png`
  - `src/assets/icons/app_icon_adaptive_background.png`
  - `src/assets/logos/logo_baraq_primary.png`
- Run `npm run typecheck`
- Verify Student Sources upload uses JWT and does not send `user` in the body
- Verify مكتبتي الدراسية collection routes are present in `apiRoutes` and old source routes are unchanged

## Flow Verification

- Splash
- Onboarding
- Register
- Login
- Restore session
- Profile setup
- Subjects selection
- Home
- Create study plan
- Today tasks
- Week plan
- Complete task
- Skip task
- Reopen task
- Create quiz
- Solve quiz
- Submit quiz
- Result
- Profile
- Settings
- Logout
- Student Sources list
- Library home shows one clear create-folder CTA and one upload-source CTA
- Create a source folder/project
- Open source folder details
- Upload source inside a folder
- Use folder with Khota, Fahes, and Rasheed when backend capabilities allow it
- Source upload for TXT/PDF/image/Word/PowerPoint/audio
- Source details, process, use with characters, and delete
- Khota source-to-plan result opens study plan details when backend returns an id
- Fahes source-to-quiz result opens quiz details when backend returns an id
- Rasheed advice is displayed from backend response
- Kholasa and Sada remain coming-soon states

## Build Verification

- Run `npm ci`
- Run `npm run typecheck`
- Run `npx expo-doctor`
- Run `npx expo export --platform android --output-dir .expo-export-check`
- For sources verification, run `npx expo export --platform android --output-dir .expo-export-check-sources`
- Run `eas build --platform android --profile preview --clear-cache`

## Edge Cases

- No internet
- Invalid token
- API down
- Empty states for tasks, plans, quizzes, and subjects
- Empty sources list
- Unsupported source file type
- Source file larger than 25MB
- Source without selected subject
- Source without selected folder
- Folder with no sources
- Capabilities response missing or feature unavailable
- Upload validation errors from `file`, `title`, `detail`, and `non_field_errors`
