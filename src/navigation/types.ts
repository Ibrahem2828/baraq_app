import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParamList = { Splash: undefined; Onboarding: undefined; Auth: NavigatorScreenParams<AuthStackParamList> | undefined; App: NavigatorScreenParams<AppStackParamList> | undefined };
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  VerifyEmail: { email: string; channel?: "email" | "sms"; phoneLastDigits?: string; resendAfter?: number };
  ForgotPassword: undefined;
  ResetPassword: { uid: string; token: string };
};
export type AppTabParamList = { Home: undefined; Plans: undefined; Summaries: undefined; Quizzes: undefined; Library: undefined; Account: undefined; };

export type AppStackParamList = {
  MainTabs: NavigatorScreenParams<AppTabParamList> | undefined;
  OnboardingPreview: undefined;
  /** Guided first-lecture journey; registered only when featureFlags.firstLecture. */
  FirstLecture: undefined;
  Khota: undefined; Fahes: undefined; Rasheed: undefined; Kholasa: undefined; Sada: undefined;
  Sources: undefined;
  SourceUpload: { collectionId?: number | string } | undefined; SourceDetails: { sourceId: number | string }; SourceUse: { sourceId: number | string; assistant?: "kholasa" | "khota"; summaryId?: number };
  CollectionCreate: undefined; CollectionDetails: { collectionId: number | string }; CollectionEdit: { collectionId: number | string }; CollectionUse: { collectionId: number | string; assistant?: "kholasa" | "khota"; summaryId?: number };
  Projects: undefined; ProjectCreate: undefined; ProjectDetails: { projectId: string }; ProjectEdit: { projectId: string };
  AIJobProgress: { jobId: string; label?: string };
  AITaskForm: { character: "fahes" | "khota" | "rasheed"; sourceId?: number | string; collectionId?: number | string };
  ProfileSetup: undefined; SubjectsSelection: undefined; TodayTasks: { quick?: boolean } | undefined; WeekPlan: undefined; StudyPlans: undefined; StudyPlanCreate: undefined; StudyPlanDetails: { planId: number; jobId?: string }; StudyTaskDetails: { taskId: number; planId?: number };
  QuizList: undefined; QuizCreate: undefined; QuizDetails: { quizId: number }; QuizSolve: { attemptId: number; quizId?: number }; QuizResult: { attemptId: number };
  Recommendations: undefined; RecommendationDetails: { recommendationId: number }; Summaries: undefined; SummaryDetails: { summaryId: number; jobId?: string; rescue?: boolean }; Transcriptions: undefined; TranscriptionDetails: { transcriptionId: number };
  Exams: undefined; StudyReference: undefined; MistakesNotebook: undefined; MistakeCreate: undefined; ReviewToday: undefined;
  Subscription: undefined; Notifications: undefined; SupportTickets: undefined; SupportTicketCreate: undefined; SupportTicketDetails: { ticketId: number }; ChangePassword: undefined;
  Profile: undefined; EditProfile: undefined; JoinOrganization: undefined; About: undefined; PrivacyPolicy: undefined; Terms: undefined;
};
