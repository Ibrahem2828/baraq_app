# Baraq Asset Guide

This file documents assets used now and assets required before broader release work.

## Required For Release

- `app_icon_1024.png`
- `app_icon_adaptive_foreground.png`
- `app_icon_adaptive_background.png`
- `logo_baraq_primary.png`
- `bg_splash_light.png`
- `character_khota_full.png`
- `character_fahes_full.png`

If available later, one animated splash source can also be maintained in parallel:

- `splash_baraq_gems_reveal.lottie`

## Optional Assets

- `motion_gem_loader.lottie`
- `success_task_completed.lottie`
- `motion_quiz_result_fahes.lottie`
- `splash_baraq_gems_reveal.mp4`
- Empty state illustrations:
  - `empty_today_tasks.png`
  - `empty_quizzes.png`
  - `empty_subjects.png`
  - `empty_no_connection.png`
  - `empty_api_error.png`

## Logos

- `logo_baraq_primary.png`
- `logo_baraq_icon.png`
- `logo_baraq_wordmark.png`
- `logo_baraq_mono.png`

## App Icons

- `app_icon_1024.png`
- `app_icon_adaptive_foreground.png`
- `app_icon_adaptive_background.png`

Recommended Android setup:

- Use `app_icon_1024.png` as the main Expo icon.
- Use `app_icon_adaptive_foreground.png` as a transparent foreground with extra safe padding.
- Prefer a flat `backgroundColor` in `app.json` for the adaptive background unless a dedicated background image is visually better than a solid fill.

## Characters

- `character_khota_full.png`
- `character_fahes_full.png`
- `character_kholasa_full.png`
- `character_rasheed_full.png`
- `character_sada_full.png`

## Notes

- Do not import assets that do not exist on disk.
- Keep `app.json` icon and adaptive icon paths aligned with the files above.
- Use placeholder legal or release copy if content assets are not ready yet.
