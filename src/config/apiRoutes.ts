import { apiRoute } from "./api";

type ResourceId = number | string;
const withId = (resourcePath: string, id: ResourceId) => `${resourcePath}${id}/`;

export const apiRoutes = {
  organizations: { joinPreview: apiRoute("join/preview/"), joinConfirm: apiRoute("join/confirm/"), memberships: apiRoute("my/memberships/") },
  auth: {
    register: apiRoute("auth/register/"), login: apiRoute("auth/login/"), refresh: apiRoute("auth/refresh/"), logout: apiRoute("auth/logout/"),
    verifyEmail: apiRoute("auth/verify-email/"), resendOtp: apiRoute("auth/resend-otp/"),
    changePassword: apiRoute("auth/change-password/"), passwordReset: apiRoute("auth/password-reset/"), passwordResetConfirm: apiRoute("auth/password-reset/confirm/"),
  },
  users: { me: apiRoute("users/me/"), updateMe: apiRoute("users/me/") },
  students: {
    setupProfile: apiRoute("students/setup-profile/"), profile: apiRoute("students/profile/"),
    exams: apiRoute("students/exams/"), examDetail: (id: ResourceId) => withId(apiRoute("students/exams/"), id),
    healthReference: apiRoute("students/health-reference/"),
  },
  subjects: { stages: apiRoute("education-stages/"), subjects: apiRoute("subjects/"), userSubjects: apiRoute("users/subjects/"), userSubjectDetail: (id: ResourceId) => withId(apiRoute("users/subjects/"), id) },
  education: { stages: apiRoute("education-stages/") },
  projects: {
    list: apiRoute("projects/"), detail: (id: ResourceId) => withId(apiRoute("projects/"), id),
    activity: (id: ResourceId) => `${withId(apiRoute("projects/"), id)}activity/`,
    archive: (id: ResourceId) => `${withId(apiRoute("projects/"), id)}archive/`,
    restore: (id: ResourceId) => `${withId(apiRoute("projects/"), id)}restore/`,
  },
  studyPlans: { list: apiRoute("study-plans/"), today: apiRoute("study-plans/today/"), week: apiRoute("study-plans/week/"), detail: (id: ResourceId) => withId(apiRoute("study-plans/"), id), tasks: (id: ResourceId) => `${withId(apiRoute("study-plans/"), id)}tasks/` },
  studyTasks: { detail: (id: ResourceId) => withId(apiRoute("study-tasks/"), id), complete: (id: ResourceId) => `${withId(apiRoute("study-tasks/"), id)}complete/`, skip: (id: ResourceId) => `${withId(apiRoute("study-tasks/"), id)}skip/`, reopen: (id: ResourceId) => `${withId(apiRoute("study-tasks/"), id)}reopen/` },
  quizzes: { list: apiRoute("quizzes/"), detail: (id: ResourceId) => withId(apiRoute("quizzes/"), id), start: (id: ResourceId) => `${withId(apiRoute("quizzes/"), id)}start/`, archive: (id: ResourceId) => `${withId(apiRoute("quizzes/"), id)}archive/` },
  quizAttempts: { list: apiRoute("quiz-attempts/"), detail: (id: ResourceId) => withId(apiRoute("quiz-attempts/"), id), answer: (id: ResourceId) => `${withId(apiRoute("quiz-attempts/"), id)}answer/`, submit: (id: ResourceId) => `${withId(apiRoute("quiz-attempts/"), id)}submit/`, result: (id: ResourceId) => `${withId(apiRoute("quiz-attempts/"), id)}result/`, abandon: (id: ResourceId) => `${withId(apiRoute("quiz-attempts/"), id)}abandon/` },
  questionBank: { list: apiRoute("question-bank/"), detail: (id: ResourceId) => withId(apiRoute("question-bank/"), id) },
  studentSources: {
    list: apiRoute("student-sources/"), detail: (id: ResourceId) => withId(apiRoute("student-sources/"), id), process: (id: ResourceId) => `${withId(apiRoute("student-sources/"), id)}process/`, capabilities: (id: ResourceId) => `${withId(apiRoute("student-sources/"), id)}capabilities/`, useWithCharacter: (id: ResourceId) => `${withId(apiRoute("student-sources/"), id)}use-with-character/`, useWithKhota: (id: ResourceId) => `${withId(apiRoute("student-sources/"), id)}use-with-khota/`, useWithFahes: (id: ResourceId) => `${withId(apiRoute("student-sources/"), id)}use-with-fahes/`, useWithRasheed: (id: ResourceId) => `${withId(apiRoute("student-sources/"), id)}use-with-rasheed/`, useWithKholasa: (id: ResourceId) => `${withId(apiRoute("student-sources/"), id)}use-with-kholasa/`, useWithSada: (id: ResourceId) => `${withId(apiRoute("student-sources/"), id)}use-with-sada/`,
  },
  studentSourceCollections: {
    list: apiRoute("student-source-collections/"), detail: (id: ResourceId) => withId(apiRoute("student-source-collections/"), id), sources: (id: ResourceId) => `${withId(apiRoute("student-source-collections/"), id)}sources/`, capabilities: (id: ResourceId) => `${withId(apiRoute("student-source-collections/"), id)}capabilities/`, useWithCharacter: (id: ResourceId) => `${withId(apiRoute("student-source-collections/"), id)}use-with-character/`, useWithKhota: (id: ResourceId) => `${withId(apiRoute("student-source-collections/"), id)}use-with-khota/`, useWithFahes: (id: ResourceId) => `${withId(apiRoute("student-source-collections/"), id)}use-with-fahes/`, useWithRasheed: (id: ResourceId) => `${withId(apiRoute("student-source-collections/"), id)}use-with-rasheed/`, useWithKholasa: (id: ResourceId) => `${withId(apiRoute("student-source-collections/"), id)}use-with-kholasa/`, useWithSada: (id: ResourceId) => `${withId(apiRoute("student-source-collections/"), id)}use-with-sada/`,
  },
  aiJobs: { capabilities: apiRoute("ai/capabilities/"), list: apiRoute("ai/jobs/"), detail: (publicId: ResourceId) => withId(apiRoute("ai/jobs/"), publicId), cancel: (publicId: ResourceId) => `${withId(apiRoute("ai/jobs/"), publicId)}cancel/`, refresh: (publicId: ResourceId) => `${withId(apiRoute("ai/jobs/"), publicId)}refresh/`, feedback: (publicId: ResourceId) => `${withId(apiRoute("ai/jobs/"), publicId)}feedback/` },
  subscriptions: {
    me: apiRoute("subscriptions/me/"), plans: apiRoute("subscriptions/plans/"),
    wallet: apiRoute("subscriptions/wallet/"), checkout: apiRoute("subscriptions/wallet/checkout/"),
    receipts: apiRoute("subscriptions/wallet/receipts/"),
  },
  notifications: { list: apiRoute("notifications/"), unreadCount: apiRoute("notifications/unread-count/"), preferences: apiRoute("notifications/preferences/"), devices: apiRoute("notifications/devices/"), detail: (id: ResourceId) => withId(apiRoute("notifications/"), id), markRead: (id: ResourceId) => `${withId(apiRoute("notifications/"), id)}mark-read/`, markAllRead: apiRoute("notifications/mark-all-read/") },
  support: { tickets: apiRoute("support/tickets/"), ticket: (id: ResourceId) => withId(apiRoute("support/tickets/"), id), ticketMessages: (id: ResourceId) => `${withId(apiRoute("support/tickets/"), id)}messages/`, closeTicket: (id: ResourceId) => `${withId(apiRoute("support/tickets/"), id)}close/` },
  recommendations: { list: apiRoute("recommendations/"), detail: (id: ResourceId) => withId(apiRoute("recommendations/"), id), markRead: (id: ResourceId) => `${withId(apiRoute("recommendations/"), id)}mark-read/` },
  summaries: { list: apiRoute("summaries/"), detail: (id: ResourceId) => withId(apiRoute("summaries/"), id) },
  transcriptions: { list: apiRoute("transcriptions/"), detail: (id: ResourceId) => withId(apiRoute("transcriptions/"), id) },
  mistakes: {
    list: apiRoute("mistakes/"), detail: (id: ResourceId) => withId(apiRoute("mistakes/"), id), review: (id: ResourceId) => `${withId(apiRoute("mistakes/"), id)}review/`,
    importFromAttempt: apiRoute("mistakes/import-from-attempt/"), reviewQueue: apiRoute("mistakes/review-queue/"), flashcardReview: apiRoute("mistakes/flashcards/review/"),
  },
  health: apiRoute("health/"),
} as const;
