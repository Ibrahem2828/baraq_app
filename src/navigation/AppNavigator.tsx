import React from "react";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { createNativeStackNavigator, type NativeStackNavigationOptions } from "@react-navigation/native-stack";

import { AppShell } from "../components/layout";
import { HeaderActions } from "../components/layout/HeaderActions";
import { AppButton, AppText } from "../components/ui";
import { MainTabNavigator } from "./MainTabNavigator";
import { useAppTheme } from "../hooks/useAppTheme";
import { AIJobProgressScreen } from "../features/aiJobs/screens/AIJobProgressScreen";
import { AITaskFormScreen } from "../features/aiJobs/screens/AITaskFormScreen";
import { ChangePasswordScreen } from "../features/auth/screens/ChangePasswordScreen";
import { NotificationsScreen } from "../features/notifications/screens/NotificationsScreen";
import { OnboardingPreviewScreen } from "../features/onboarding/screens/OnboardingPreviewScreen";
import { RecommendationDetailsScreen } from "../features/recommendations/screens/RecommendationDetailsScreen";
import { RecommendationsScreen } from "../features/recommendations/screens/RecommendationsScreen";
import { RasheedScreen } from "../features/characters/screens/RasheedScreen";
import { SubscriptionScreen } from "../features/subscriptions/screens/SubscriptionScreen";
import { SummaryDetailsScreen } from "../features/summaries/screens/SummaryDetailsScreen";
import { SummariesScreen } from "../features/summaries/screens/SummariesScreen";
import { SupportTicketCreateScreen } from "../features/support/screens/SupportTicketCreateScreen";
import { SupportTicketDetailsScreen } from "../features/support/screens/SupportTicketDetailsScreen";
import { SupportTicketsScreen } from "../features/support/screens/SupportTicketsScreen";
import { TranscriptionDetailsScreen } from "../features/transcriptions/screens/TranscriptionDetailsScreen";
import { TranscriptionsScreen } from "../features/transcriptions/screens/TranscriptionsScreen";
import { KholasaScreen } from "../features/characters/screens/KholasaScreen";
import { KhotaScreen } from "../features/characters/screens/KhotaScreen";
import { SadaScreen } from "../features/characters/screens/SadaScreen";
import { EditProfileScreen } from "../features/profile/screens/EditProfileScreen";
import { ProfileScreen } from "../features/profile/screens/ProfileScreen";
import { ProfileSetupScreen } from "../features/profile/screens/ProfileSetupScreen";
import { QuizCreateScreen } from "../features/quizzes/screens/QuizCreateScreen";
import { QuizDetailsScreen } from "../features/quizzes/screens/QuizDetailsScreen";
import { QuizListScreen } from "../features/quizzes/screens/QuizListScreen";
import { QuizResultScreen } from "../features/quizzes/screens/QuizResultScreen";
import { QuizSolveScreen } from "../features/quizzes/screens/QuizSolveScreen";
import { AboutScreen } from "../features/settings/screens/AboutScreen";
import { PrivacyPolicyScreen } from "../features/settings/screens/PrivacyPolicyScreen";
import { JoinOrganizationScreen } from "../features/organizations/screens/JoinOrganizationScreen";
import { TermsScreen } from "../features/settings/screens/TermsScreen";
import { ProjectCreateScreen } from "../features/projects/screens/ProjectCreateScreen";
import { ProjectDetailsScreen } from "../features/projects/screens/ProjectDetailsScreen";
import { ProjectEditScreen } from "../features/projects/screens/ProjectEditScreen";
import { ProjectsScreen } from "../features/projects/screens/ProjectsScreen";
import { CollectionCreateScreen } from "../features/sources/screens/CollectionCreateScreen";
import { CollectionDetailsScreen } from "../features/sources/screens/CollectionDetailsScreen";
import { CollectionEditScreen } from "../features/sources/screens/CollectionEditScreen";
import { CollectionUseScreen } from "../features/sources/screens/CollectionUseScreen";
import { SourceDetailsScreen } from "../features/sources/screens/SourceDetailsScreen";
import { SourcesScreen } from "../features/sources/screens/SourcesScreen";
import { SourceUploadScreen } from "../features/sources/screens/SourceUploadScreen";
import { SourceUseScreen } from "../features/sources/screens/SourceUseScreen";
import { StudyPlanCreateScreen } from "../features/studyPlans/screens/StudyPlanCreateScreen";
import { StudyPlanDetailsScreen } from "../features/studyPlans/screens/StudyPlanDetailsScreen";
import { StudyPlansScreen } from "../features/studyPlans/screens/StudyPlansScreen";
import { StudyTaskDetailsScreen } from "../features/studyPlans/screens/StudyTaskDetailsScreen";
import { TodayTasksScreen } from "../features/studyPlans/screens/TodayTasksScreen";
import { WeekPlanScreen } from "../features/studyPlans/screens/WeekPlanScreen";
import { SubjectsSelectionScreen } from "../features/subjects/screens/SubjectsSelectionScreen";
import { ExamsScreen } from "../features/exams/screens/ExamsScreen";
import { MistakeCreateScreen } from "../features/mistakes/screens/MistakeCreateScreen";
import { MistakesNotebookScreen } from "../features/mistakes/screens/MistakesNotebookScreen";
import { ReviewTodayScreen } from "../features/mistakes/screens/ReviewTodayScreen";
import { StudyReferenceScreen } from "../features/studyReference/screens/StudyReferenceScreen";
import { AppStackParamList } from "./types";
import { FirstLectureRoute } from "../features/firstLecture/FirstLectureRoute";
import {
  APP_ROUTE_NAMES,
  isRouteRegistered,
  usesFallbackScreen,
  type AppRouteName,
} from "./routeRegistry";

const Stack = createNativeStackNavigator<AppStackParamList>();

// Keep old navigation targets resolvable without mounting an assistant that is not in the V1 roster.
function UnavailableAssistant() {
  const navigation = useNavigation<NavigationProp<AppStackParamList>>();
  return (
    <AppShell backgroundColor="surface.background" scroll>
      <AppText>هذه المساعدة غير متاحة في هذا الإصدار. المساعدتان المتاحتان هما خلاصة وخُطى.</AppText>
      <AppButton
        title="العودة إلى الرئيسية"
        onPress={() => navigation.navigate("MainTabs", { screen: "Home" })}
      />
    </AppShell>
  );
}

type RegisteredScreenProps = {
  name: AppRouteName;
  component: React.ComponentType<never>;
  options?: NativeStackNavigationOptions;
};

// The navigator is typed against AppStackParamList; the registry-driven map below only supplies the
// component slot for each declared route, so one loose view of Stack.Screen keeps that mapping simple.
const RegisteredStackScreen = Stack.Screen as unknown as React.ComponentType<RegisteredScreenProps>;

type ScreenEntry = {
  component: React.ComponentType<never>;
  options?: NativeStackNavigationOptions;
  /** Options used instead of `options` while the route's fallback placeholder is mounted. */
  fallbackOptions?: NativeStackNavigationOptions;
};

const unavailableFallbackOptions: NativeStackNavigationOptions = { title: "غير متاح" };

/**
 * Screen component and header options for every route in AppStackParamList, keyed by route name so a
 * missing entry is a compile error. Whether an entry is actually mounted is decided by
 * routeRegistry (gate + fallback), not by this table.
 */
const SCREEN_ENTRIES: Record<AppRouteName, ScreenEntry> = {
  MainTabs: { component: MainTabNavigator, options: { headerShown: false } },
  OnboardingPreview: { component: OnboardingPreviewScreen, options: { headerShown: false } },
  FirstLecture: { component: FirstLectureRoute, options: { headerShown: false } },
  Rasheed: {
    component: RasheedScreen,
    options: { title: "رشيد", animation: "fade_from_bottom" },
    fallbackOptions: unavailableFallbackOptions,
  },
  Fahes: {
    component: QuizListScreen,
    options: { title: "فاحص", animation: "fade_from_bottom" },
    fallbackOptions: unavailableFallbackOptions,
  },
  Khota: { component: KhotaScreen, options: { title: "خُطى", animation: "slide_from_right" } },
  Kholasa: { component: KholasaScreen, options: { title: "خلاصة", animation: "fade_from_bottom" } },
  Sada: { component: SadaScreen, options: { title: "صدى", animation: "fade_from_bottom" } },
  Sources: { component: SourcesScreen, options: { title: "مكتبتي", animation: "slide_from_right" } },
  SourceUpload: { component: SourceUploadScreen, options: { title: "رفع مصدر", animation: "slide_from_right" } },
  SourceDetails: { component: SourceDetailsScreen, options: { title: "تفاصيل المصدر", animation: "slide_from_right" } },
  SourceUse: { component: SourceUseScreen, options: { title: "استخدام المصدر", animation: "slide_from_right" } },
  CollectionCreate: { component: CollectionCreateScreen, options: { title: "إنشاء مجلد", animation: "slide_from_right" } },
  CollectionDetails: { component: CollectionDetailsScreen, options: { title: "تفاصيل المجلد", animation: "slide_from_right" } },
  CollectionEdit: { component: CollectionEditScreen, options: { title: "تعديل المجلد", animation: "slide_from_right" } },
  CollectionUse: { component: CollectionUseScreen, options: { title: "استخدام المجلد", animation: "slide_from_right" } },
  Projects: { component: ProjectsScreen, options: { title: "مساحات العمل", animation: "slide_from_right" } },
  ProjectCreate: { component: ProjectCreateScreen, options: { title: "مساحة عمل جديدة", animation: "slide_from_right" } },
  ProjectDetails: { component: ProjectDetailsScreen, options: { title: "مساحة العمل", animation: "slide_from_right" } },
  ProjectEdit: { component: ProjectEditScreen, options: { title: "تعديل مساحة العمل", animation: "slide_from_right" } },
  AIJobProgress: { component: AIJobProgressScreen, options: { title: "حالة المهمة", animation: "slide_from_right" } },
  AITaskForm: { component: AITaskFormScreen, options: { title: "طلب جديد", animation: "slide_from_right" } },
  ProfileSetup: { component: ProfileSetupScreen, options: { title: "إعداد الملف الدراسي", animation: "slide_from_right" } },
  SubjectsSelection: { component: SubjectsSelectionScreen, options: { title: "اختيار المواد", animation: "slide_from_right" } },
  TodayTasks: { component: TodayTasksScreen, options: { title: "مهام اليوم", animation: "slide_from_right" } },
  WeekPlan: { component: WeekPlanScreen, options: { title: "خطة الأسبوع", animation: "slide_from_right" } },
  StudyPlans: { component: StudyPlansScreen, options: { title: "خططي الدراسية", animation: "slide_from_right" } },
  StudyPlanCreate: { component: StudyPlanCreateScreen, options: { title: "إنشاء خطة", animation: "slide_from_right" } },
  StudyPlanDetails: { component: StudyPlanDetailsScreen, options: { title: "تفاصيل الخطة", animation: "slide_from_right" } },
  StudyTaskDetails: { component: StudyTaskDetailsScreen, options: { title: "تفاصيل المهمة", animation: "slide_from_right" } },
  QuizList: { component: QuizListScreen, options: { title: "الاختبارات", animation: "slide_from_right" } },
  QuizCreate: { component: QuizCreateScreen, options: { title: "إنشاء اختبار", animation: "slide_from_right" } },
  QuizDetails: { component: QuizDetailsScreen, options: { title: "تفاصيل الاختبار", animation: "slide_from_right" } },
  QuizSolve: { component: QuizSolveScreen, options: { title: "حل الاختبار", animation: "fade" } },
  QuizResult: { component: QuizResultScreen, options: { title: "النتيجة", animation: "fade_from_bottom" } },
  Recommendations: { component: RecommendationsScreen, options: { title: "توصيات", animation: "slide_from_right" } },
  RecommendationDetails: { component: RecommendationDetailsScreen, options: { title: "تفاصيل التوصية", animation: "slide_from_right" } },
  Summaries: { component: SummariesScreen, options: { title: "خلاصة", animation: "slide_from_right" } },
  SummaryDetails: { component: SummaryDetailsScreen, options: { title: "تفاصيل الملخص", animation: "slide_from_right" } },
  Transcriptions: { component: TranscriptionsScreen, options: { title: "صدى", animation: "slide_from_right" } },
  TranscriptionDetails: { component: TranscriptionDetailsScreen, options: { title: "تفاصيل التفريغ", animation: "slide_from_right" } },
  Exams: { component: ExamsScreen, options: { title: "امتحاناتي", animation: "slide_from_right" } },
  StudyReference: { component: StudyReferenceScreen, options: { title: "المرجع الدراسي", animation: "slide_from_right" } },
  MistakesNotebook: { component: MistakesNotebookScreen, options: { title: "دفتر أخطائي", animation: "slide_from_right" } },
  MistakeCreate: { component: MistakeCreateScreen, options: { title: "إضافة خطأ", animation: "slide_from_right" } },
  ReviewToday: { component: ReviewTodayScreen, options: { title: "مراجعة اليوم", animation: "slide_from_right" } },
  Subscription: { component: SubscriptionScreen, options: { title: "الخطة والاستخدام", animation: "slide_from_right" } },
  Notifications: { component: NotificationsScreen, options: { title: "الإشعارات", animation: "slide_from_right" } },
  SupportTickets: { component: SupportTicketsScreen, options: { title: "تذاكر الدعم", animation: "slide_from_right" } },
  SupportTicketCreate: { component: SupportTicketCreateScreen, options: { title: "إرسال تذكرة", animation: "slide_from_right" } },
  SupportTicketDetails: { component: SupportTicketDetailsScreen, options: { title: "تفاصيل التذكرة", animation: "slide_from_right" } },
  ChangePassword: { component: ChangePasswordScreen, options: { title: "تغيير كلمة المرور", animation: "slide_from_right" } },
  Profile: { component: ProfileScreen, options: { title: "الملف الشخصي", animation: "slide_from_right" } },
  EditProfile: { component: EditProfileScreen, options: { title: "تعديل الملف الشخصي", animation: "slide_from_right" } },
  JoinOrganization: { component: JoinOrganizationScreen, options: { title: "الانضمام لجهة تعليمية" } },
  About: { component: AboutScreen, options: { title: "حول برّاق", animation: "slide_from_right" } },
  PrivacyPolicy: { component: PrivacyPolicyScreen, options: { title: "سياسة الخصوصية", animation: "slide_from_right" } },
  Terms: { component: TermsScreen, options: { title: "شروط الاستخدام", animation: "slide_from_right" } },
};

type AppNavigatorProps = { initialRouteName?: keyof AppStackParamList; };

export const AppNavigator = ({ initialRouteName = "MainTabs" }: AppNavigatorProps) => {
  const { colors } = useAppTheme();
  // Registration comes straight from the route registry: a closed gate means no <Stack.Screen>
  // (unless the registry declares a placeholder), so type-level routes and mounted routes agree.
  const registeredScreens = APP_ROUTE_NAMES.filter((name) => isRouteRegistered(name)).map((name) => {
    const entry = SCREEN_ENTRIES[name];
    const fallback = usesFallbackScreen(name);
    return {
      name,
      component: fallback ? UnavailableAssistant : entry.component,
      options: fallback ? entry.fallbackOptions ?? entry.options : entry.options,
    };
  });

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface.card,
        },
        headerTintColor: colors.text.primary,
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerRight: () => <HeaderActions />,
        animation: "fade_from_bottom",
        contentStyle: {
          backgroundColor: colors.surface.background,
        },
      }}
    >
      {registeredScreens.map((screen) => (
        <RegisteredStackScreen
          key={screen.name}
          component={screen.component}
          name={screen.name}
          options={screen.options}
        />
      ))}
    </Stack.Navigator>
  );
};
