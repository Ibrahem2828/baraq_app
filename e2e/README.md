# E2E readiness

هذه السيناريوهات مهيأة لـ Maestro ولا تستخدم بيانات Mock لإثبات الإنتاج. تتطلب APK Preview مثبتًا، عنوان Staging حقيقيًا، وحساب اختبار غير إنتاجي من مدير الأسرار.

```powershell
maestro test e2e/maestro/01-onboarding.yaml
maestro test -e STAGING_TEST_EMAIL=$env:STAGING_TEST_EMAIL -e STAGING_TEST_PASSWORD=$env:STAGING_TEST_PASSWORD e2e/maestro/02-auth-smoke.yaml
```

لا تُسجل كلمات المرور أو روابط إعادة التعيين أو نصوص المصادر في ملفات النتائج. السيناريوهات التي تتطلب API أو جهازًا فعليًا تبقى `BLOCKED` حتى تتوفر البيئة.