# Baraq mobile app

## Environment

Copy `.env.example` to `.env` for local development. Production builds are configured in `eas.json` and use HTTPS only.

```env
EXPO_PUBLIC_APP_ENV=development
EXPO_PUBLIC_API_BASE_URL=https://api.barraq.xn--mgbaab0cxheq.tech
```

The app constructs every backend path through `src/config/api.ts`; production requests use the `/api/v1/` prefix.

## Run and validate

```bash
npm install
npm run typecheck
npm test
npx expo-doctor
npx expo export --platform android
```

## Android builds

```bash
npx eas-cli@latest build --platform android --profile preview
npx eas-cli@latest build --platform android --profile production
```

Do not commit `.env`, SQLite files, generated uploads, or credentials. Tokens are stored only with Expo SecureStore.