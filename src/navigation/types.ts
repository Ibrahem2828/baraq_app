import { NavigatorScreenParams } from "@react-navigation/native";

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  ProfileSetupPlaceholder: undefined;
  ProfileSetup: undefined;
  SubjectsSelection: undefined;
  App: NavigatorScreenParams<AppStackParamList> | undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ApiDebug: undefined;
  DesignSystemPreview: undefined;
};

export type AppStackParamList = {
  Home: undefined;
  CharactersHub: undefined;
  Khota: undefined;
  Fahes: undefined;
  Rasheed: undefined;
  Kholasa: undefined;
  Sada: undefined;
  Sources: undefined;
  SourceUpload: { collectionId?: number | string } | undefined;
  SourceDetails: { sourceId: number | string };
  SourceUse: { sourceId: number | string };
  CollectionCreate: undefined;
  CollectionDetails: { collectionId: number | string };
  CollectionEdit: { collectionId: number | string };
  CollectionUse: { collectionId: number | string };
  ProfileSetup: undefined;
  SubjectsSelection: undefined;
  TodayTasks: undefined;
  WeekPlan: undefined;
  StudyPlans: undefined;
  StudyPlanCreate: undefined;
  StudyPlanDetails: { planId: number };
  StudyTaskDetails: { taskId: number; planId?: number };
  QuizList: undefined;
  QuizCreate: undefined;
  QuizDetails: { quizId: number };
  QuizSolve: { attemptId: number; quizId?: number };
  QuizResult: { attemptId: number };
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  ApiDebug: undefined;
  About: undefined;
  PrivacyPolicy: undefined;
  Terms: undefined;
  DesignSystemPreview: undefined;
};
