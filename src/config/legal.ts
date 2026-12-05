const read = (name: string): string => process.env[name]?.trim() ?? "";
const invalid = (value: string): boolean =>
  !value || /blocked|placeholder|\.invalid|\[.+\]/i.test(value);

export const legalConfig = {
  entityAr: read("EXPO_PUBLIC_LEGAL_ENTITY_AR"),
  entityEn: read("EXPO_PUBLIC_LEGAL_ENTITY_EN"),
  privacyEmail: read("EXPO_PUBLIC_PRIVACY_EMAIL"),
  supportEmail: read("EXPO_PUBLIC_SUPPORT_EMAIL"),
  privacyEffectiveDate: read("EXPO_PUBLIC_PRIVACY_EFFECTIVE_DATE"),
  termsEffectiveDate: read("EXPO_PUBLIC_TERMS_EFFECTIVE_DATE"),
  privacyPolicyUrl: read("EXPO_PUBLIC_PRIVACY_POLICY_URL"),
  accountDeletionUrl: read("EXPO_PUBLIC_ACCOUNT_DELETION_URL"),
} as const;

export const isLegalConfigComplete = Object.values(legalConfig).every(
  (value) => !invalid(value),
);

export const legalDisplayValue = (value: string): string =>
  invalid(value) ? "غير مهيأ في هذه البيئة" : value;
