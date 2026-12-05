export const APP_DEFAULTS = {
  requestTimeoutMs: 20_000,
  queryStaleTimeMs: 30_000,
  defaultPageSize: 20,
} as const;

export const STORAGE_KEYS = {
  accessToken: "BARAQ_ACCESS_TOKEN",
  refreshToken: "BARAQ_REFRESH_TOKEN",
  onboardingSeen: "BARAQ_ONBOARDING_SEEN",
  activeAiJobs: "BARAQ_ACTIVE_AI_JOBS",
} as const;

export const APP_BRAND = {
  name: "Baraq",
  arabicName: "برّاق",
  tagline: "رفقاء التعلم الذكي",
} as const;

export const CHARACTERS = {
  khota: {
    name: "خُطى",
    role: "رفيق التخطيط",
    colorKey: "red",
  },
  fahes: {
    name: "فاحص",
    role: "رفيق الاختبارات",
    colorKey: "blue",
  },
  kholasa: {
    name: "خلاصة",
    role: "رفيقة المراجعة",
    colorKey: "pink",
  },
  rasheed: {
    name: "رشيد",
    role: "الإرشاد والتوصيات",
    colorKey: "green",
  },
  sada: {
    name: "صدى",
    role: "رفيق الصوت والمساعدة",
    colorKey: "purple",
  },
} as const;

export type CharacterKey = keyof typeof CHARACTERS;
