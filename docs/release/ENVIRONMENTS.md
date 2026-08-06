# البيئات

| البيئة | مصدر API | قناة EAS | التوزيع | الموافقة |
| --- | --- | --- | --- | --- |
| development | `.env` محلي فقط | development | محلي | لا توجد |
| preview الداخلي المؤقت | نطاق الإنتاج الرسمي فقط | preview | Internal APK | `EAS_EXTERNAL_UPLOAD_APPROVED=true` و`PRODUCTION_INTERNAL_TEST_APPROVED=true` |
| staging المستقبلي | عنوان Staging HTTPS حقيقي | preview | Internal APK | موافقة رفع فقط |
| production | نطاق الإنتاج الرسمي فقط | production | Store AAB | موافقة رفع وإطلاق إنتاجي |

لا توجد بيئة Staging متاحة حاليًا. لذلك يشير Profile `preview` مؤقتًا إلى الإنتاج بهدف اختبار داخلي غير مدمر فقط، بحساب اختبار مخصص. لا تستخدم هذا المسار لإنشاء أو حذف محتوى حقيقي أو لاختبار الدفع أو الاشتراك بمعلومات حقيقية.

عند توفر Staging، أعد `preview` إلى `EXPO_PUBLIC_APP_ENV=staging` وعنوانه الحقيقي، ثم أزل شرط `PRODUCTION_INTERNAL_TEST_APPROVED` من `scripts/verify-eas-approval.mjs` بعد مراجعة التغيير.