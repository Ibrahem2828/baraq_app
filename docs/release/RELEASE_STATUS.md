# حالة اعتماد الإصدار

## القرار الحالي

**NO-GO للإطلاق الخارجي أو المتاجر.**

نجحت بوابات الجودة المحلية، لكن لا يوجد عنوان Staging صالح أو حساب اختبار مخصص أو Build EAS مثبت على جهاز حقيقي. كما أن مزود مراقبة الأعطال لم يُعتمد بعد. لا يجوز تحويل هذا القرار إلى GO بالاعتماد على نجاح التصدير المحلي فقط.

## الأدلة المحلية

| البوابة | النتيجة | الدليل |
| --- | --- | --- |
| TypeScript | PASS | `npm run typecheck` |
| Lint | PASS | `npm run lint` |
| Regression tests | PASS | `npm test` — 10 suites / 42 tests بعد إضافة تحقق Deep Link |
| Expo compatibility | PASS | `npx expo-doctor` — 18/18 |
| Android JavaScript export | PASS | `npm run export:android` |
| Secret scan | PASS | `npm run security:scan` |
| Dependency audit | PASS (high gate) | `npm audit --audit-level=high` — no High/Critical; 14 Moderate in Expo tooling `uuid` chain |
| Release config (development) | PASS | `npm run release:validate` |

## البوابات المحجوبة

| البوابة | الحالة | الإجراء المطلوب |
| --- | --- | --- |
| Staging | DEFERRED | تم اعتماد Preview داخلي مؤقت ضد الإنتاج بموافقة منفصلة وحساب اختبار غير مدمر. |
| Android Preview EAS | BLOCKED BY APPROVAL + COMMIT | شجرة Git نظيفة، ثم `EAS_EXTERNAL_UPLOAD_APPROVED=true` و`PRODUCTION_INTERNAL_TEST_APPROVED=true`. |
| اختبار جهاز فعلي | BLOCKED BY BUILD | تثبيت APK الناتج وإرفاق نتيجة Smoke Test. |
| رحلة E2E ضد API حقيقي | BLOCKED BY ENVIRONMENT | تشغيل ملفات Maestro المرفقة ضد Build مثبت وحساب Staging. |
| Crash monitoring | BLOCKED BY CONFIGURATION | اعتماد مزود مراقبة يراجع الخصوصية، إعداد Source Maps، والتحقق من حدث اختبار منقح. |
| iOS/TestFlight | BLOCKED BY EXTERNAL ACCESS | حساب Apple وتوقيع وبناء TestFlight. |

## ضوابط قائمة

- Build وSubmit وUpdate الخارجي محميون بمتغيرات موافقة صريحة.
- بيئة preview تستخدم الإنتاج مؤقتًا لاختبار داخلي غير مدمر فقط، ومحميّة بموافقة `PRODUCTION_INTERNAL_TEST_APPROVED=true`.
- Deep Link الوحيد المسموح هو `baraq://reset-password` مع `uid` و`token` صالحين ومحدودين.
- المراقبة الافتراضية لا ترسل أي Telemetry وتزيل السمات الحساسة.
- لا تحفظ الجلسة إلا في SecureStore ولا تعرض التوكنات أو محتوى المصادر في السجلات.