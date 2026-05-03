type ResourceId = number | string;

const withId = (resourcePath: string, id: ResourceId) => `${resourcePath}${id}/`;

export const apiRoutes = {
  auth: {
    register: "/api/auth/register/",
    login: "/api/auth/login/",
    refresh: "/api/auth/refresh/",
  },
  users: {
    me: "/api/users/me/",
    updateMe: "/api/users/me/",
  },
  students: {
    setupProfile: "/api/students/setup-profile/",
    profile: "/api/students/profile/",
  },
  subjects: {
    stages: "/api/education-stages/",
    subjects: "/api/subjects/",
    userSubjects: "/api/users/subjects/",
    userSubjectDetail: (id: ResourceId) => withId("/api/users/subjects/", id),
  },
  education: {
    stages: "/api/education-stages/",
  },
  studyPlans: {
    list: "/api/study-plans/",
    today: "/api/study-plans/today/",
    week: "/api/study-plans/week/",
    detail: (id: ResourceId) => withId("/api/study-plans/", id),
    tasks: (id: ResourceId) => `${withId("/api/study-plans/", id)}tasks/`,
  },
  studyTasks: {
    detail: (id: ResourceId) => withId("/api/study-tasks/", id),
    complete: (id: ResourceId) => `${withId("/api/study-tasks/", id)}complete/`,
    skip: (id: ResourceId) => `${withId("/api/study-tasks/", id)}skip/`,
    reopen: (id: ResourceId) => `${withId("/api/study-tasks/", id)}reopen/`,
  },
  quizzes: {
    list: "/api/quizzes/",
    detail: (id: ResourceId) => withId("/api/quizzes/", id),
    start: (id: ResourceId) => `${withId("/api/quizzes/", id)}start/`,
    archive: (id: ResourceId) => `${withId("/api/quizzes/", id)}archive/`,
  },
  quizAttempts: {
    list: "/api/quiz-attempts/",
    detail: (id: ResourceId) => withId("/api/quiz-attempts/", id),
    answer: (id: ResourceId) => `${withId("/api/quiz-attempts/", id)}answer/`,
    submit: (id: ResourceId) => `${withId("/api/quiz-attempts/", id)}submit/`,
    result: (id: ResourceId) => `${withId("/api/quiz-attempts/", id)}result/`,
    abandon: (id: ResourceId) => `${withId("/api/quiz-attempts/", id)}abandon/`,
  },
  questionBank: {
    list: "/api/question-bank/",
    detail: (id: ResourceId) => withId("/api/question-bank/", id),
  },
  aiGateway: {
    status: "/api/ai-gateway/status/",
    health: "/api/ai-gateway/health/",
  },
  health: "/api/health/",
} as const;
