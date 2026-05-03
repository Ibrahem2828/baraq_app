# API Debugging

## Current Base URL

```env
EXPO_PUBLIC_API_BASE_URL=http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io
```

Do not include endpoint paths such as `/api/users/me/` in the base URL. Endpoint paths live in `src/config/apiRoutes.ts`.

## Manual Checks

Health endpoint:

```powershell
Invoke-WebRequest -Uri "http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io/api/health/" -Method GET
```

Fallback public endpoint:

```powershell
Invoke-WebRequest -Uri "http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io/api/education-stages/" -Method GET
```

Login endpoint with manual test credentials:

```powershell
$body = @{ email = "TEST_EMAIL"; password = "TEST_PASSWORD" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://tw320m3dteu422r6rty5ra9w.76.13.155.172.sslip.io/api/auth/login/" -Method POST -ContentType "application/json" -Body $body
```

Replace `TEST_EMAIL` and `TEST_PASSWORD` manually. Do not commit real credentials.

## In-App Debug Screen

Open `API Debug` from the login screen or settings screen.

Use it to verify:

- The APK is using the expected `API_BASE_URL`
- `/api/health/` or `/api/education-stages/` is reachable
- Login endpoint responds without saving passwords or tokens

## Common Network Error Causes

- Android blocks HTTP cleartext traffic
- APK was built before `android.usesCleartextTraffic=true`
- `.env` was not available at build time and the app fell back to a wrong URL
- Backend is down or unreachable from the phone network
- DNS/VPN/proxy issue on the phone
- Wrong base URL or endpoint path
- Request timeout

## Quick Fix Checklist

1. Confirm `.env` has the correct `EXPO_PUBLIC_API_BASE_URL`.
2. Confirm `src/config/env.ts` does not fall back to localhost for APK builds.
3. Confirm `app.json` has `expo.android.usesCleartextTraffic=true` while the backend is HTTP.
4. Build and install a new APK after any `app.json` change.
5. Open `API Debug` on the phone and run the health check.

## Build

```bash
npm ci
npm run typecheck
eas build --platform android --profile preview --clear-cache
```
