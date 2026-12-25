import React from "react";
import { useNavigation, type NavigationProp } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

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
import { featureFlags } from "../config/featureFlags";
import { FirstLectureRoute } from "../features/firstLecture/FirstLectureRoute";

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

type AppNavigatorProps = { initialRouteName?: keyof AppStackParamList; };

export const AppNavigator = ({ initialRouteName = "MainTabs" }: AppNavigatorProps) => {
  const { colors } = useAppTheme();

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
      <Stack.Screen component={MainTabNavigator} name="MainTabs" options={{ headerShown: false }} />
      <Stack.Screen component={OnboardingPreviewScreen} name="OnboardingPreview" options={{ headerShown: false }} />
      {featureFlags.firstLecture ? (
        <Stack.Screen component={FirstLectureRoute} name="FirstLecture" options={{ headerShown: false }} />
      ) : null}
      {featureFlags.rasheed ? (
        <>
          <Stack.Screen component={RasheedScreen} name="Rasheed" options={{ title: "رشيد", animation: "fade_from_bottom" }} />
          <Stack.Screen component={RecommendationsScreen} name="Recommendations" options={{ title: "توصيات", animation: "slide_from_right" }} />
          <Stack.Screen component={RecommendationDetailsScreen} name="RecommendationDetails" options={{ title: "تفاصيل التوصية", animation: "slide_from_right" }} />
        </>
      ) : (
        <Stack.Screen component={UnavailableAssistant} name="Rasheed" options={{ title: "غير متاح" }} />
      )}
      {featureFlags.fahes ? (
        <>
          <Stack.Screen component={QuizListScreen} name="Fahes" options={{ title: "فاحص", animation: "fade_from_bottom" }} />
          <Stack.Screen component={QuizListScreen} name="QuizList" options={{ title: "الاختبارات", animation: "slide_from_right" }} />
          <Stack.Screen component={QuizCreateScreen} name="QuizCreate" options={{ title: "إنشاء اختبار", animation: "slide_from_right" }} />
          <Stack.Screen
            component={QuizDetailsScreen}
            name="QuizDetails"
            options={{ title: "تفاصيل الاختبار", animation: "slide_from_right" }}
          />
          <Stack.Screen component={QuizSolveScreen} name="QuizSolve" options={{ title: "حل الاختبار", animation: "fade" }} />
          <Stack.Screen component={QuizResultScreen} name="QuizResult" options={{ title: "النتيجة", animation: "fade_from_bottom" }} />
        </>
      ) : (
        <Stack.Screen component={UnavailableAssistant} name="Fahes" options={{ title: "غير متاح" }} />
      )}
      <Stack.Screen component={KhotaScreen} name="Khota" options={{ title: "خُطى", animation: "slide_from_right" }} />
      <Stack.Screen component={SourcesScreen} name="Sources" options={{ title: "مكتبتي", animation: "slide_from_right" }} />
      <Stack.Screen component={StudyPlansScreen} name="StudyPlans" options={{ title: "خططي الدراسية", animation: "slide_from_right" }} />
      {featureFlags.kholasa ? (
        <>
          <Stack.Screen component={KholasaScreen} name="Kholasa" options={{ title: "خلاصة", animation: "fade_from_bottom" }} />
          <Stack.Screen component={SummariesScreen} name="Summaries" options={{ title: "خلاصة", animation: "slide_from_right" }} />
          <Stack.Screen component={SummaryDetailsScreen} name="SummaryDetails" options={{ title: "تفاصيل الملخص", animation: "slide_from_right" }} />
        </>
      ) : null}
      {featureFlags.sada ? (
        <>
          <Stack.Screen component={SadaScreen} name="Sada" options={{ title: "صدى", animation: "fade_from_bottom" }} />
          <Stack.Screen component={TranscriptionsScreen} name="Transcriptions" options={{ title: "صدى", animation: "slide_from_right" }} />
          <Stack.Screen component={TranscriptionDetailsScreen} name="TranscriptionDetails" options={{ title: "تفاصيل التفريغ", animation: "slide_from_right" }} />
        </>
      ) : null}
      <Stack.Screen component={SourceUploadScreen} name="SourceUpload" options={{ title: "رفع مصدر", animation: "slide_from_right" }} />
      <Stack.Screen component={SourceDetailsScreen} name="SourceDetails" options={{ title: "تفاصيل المصدر", animation: "slide_from_right" }} />
      <Stack.Screen component={SourceUseScreen} name="SourceUse" options={{ title: "استخدام المصدر", animation: "slide_from_right" }} />
      <Stack.Screen component={AITaskFormScreen} name="AITaskForm" options={{ title: "طلب جديد", animation: "slide_from_right" }} />
      <Stack.Screen component={AIJobProgressScreen} name="AIJobProgress" options={{ title: "حالة المهمة", animation: "slide_from_right" }} />
      <Stack.Screen component={ExamsScreen} name="Exams" options={{ title: "امتحاناتي", animation: "slide_from_right" }} />
      <Stack.Screen component={MistakesNotebookScreen} name="MistakesNotebook" options={{ title: "دفتر أخطائي", animation: "slide_from_right" }} />
      <Stack.Screen component={MistakeCreateScreen} name="MistakeCreate" options={{ title: "إضافة خطأ", animation: "slide_from_right" }} />
      <Stack.Screen component={ReviewTodayScreen} name="ReviewToday" options={{ title: "مراجعة اليوم", animation: "slide_from_right" }} />
      <Stack.Screen component={StudyReferenceScreen} name="StudyReference" options={{ title: "المرجع الدراسي", animation: "slide_from_right" }} />
      <Stack.Screen component={SubscriptionScreen} name="Subscription" options={{ title: "الخطة والاستخدام", animation: "slide_from_right" }} />
      <Stack.Screen component={NotificationsScreen} name="Notifications" options={{ title: "الإشعارات", animation: "slide_from_right" }} />
      <Stack.Screen component={SupportTicketsScreen} name="SupportTickets" options={{ title: "تذاكر الدعم", animation: "slide_from_right" }} />
      <Stack.Screen component={SupportTicketCreateScreen} name="SupportTicketCreate" options={{ title: "إرسال تذكرة", animation: "slide_from_right" }} />
      <Stack.Screen component={SupportTicketDetailsScreen} name="SupportTicketDetails" options={{ title: "تفاصيل التذكرة", animation: "slide_from_right" }} />
      <Stack.Screen component={ChangePasswordScreen} name="ChangePassword" options={{ title: "تغيير كلمة المرور", animation: "slide_from_right" }} />
      <Stack.Screen component={CollectionCreateScreen} name="CollectionCreate" options={{ title: "إنشاء مجلد", animation: "slide_from_right" }} />
      <Stack.Screen component={CollectionDetailsScreen} name="CollectionDetails" options={{ title: "تفاصيل المجلد", animation: "slide_from_right" }} />
      <Stack.Screen component={CollectionEditScreen} name="CollectionEdit" options={{ title: "تعديل المجلد", animation: "slide_from_right" }} />
      <Stack.Screen component={CollectionUseScreen} name="CollectionUse" options={{ title: "استخدام المجلد", animation: "slide_from_right" }} />
      <Stack.Screen component={ProjectsScreen} name="Projects" options={{ title: "مساحات العمل", animation: "slide_from_right" }} />
      <Stack.Screen component={ProjectCreateScreen} name="ProjectCreate" options={{ title: "مساحة عمل جديدة", animation: "slide_from_right" }} />
      <Stack.Screen component={ProjectDetailsScreen} name="ProjectDetails" options={{ title: "مساحة العمل", animation: "slide_from_right" }} />
      <Stack.Screen component={ProjectEditScreen} name="ProjectEdit" options={{ title: "تعديل مساحة العمل", animation: "slide_from_right" }} />
      <Stack.Screen
        component={ProfileSetupScreen}
        name="ProfileSetup"
        options={{ title: "إعداد الملف الدراسي", animation: "slide_from_right" }}
      />
      <Stack.Screen
        component={SubjectsSelectionScreen}
        name="SubjectsSelection"
        options={{ title: "اختيار المواد", animation: "slide_from_right" }}
      />
      <Stack.Screen component={TodayTasksScreen} name="TodayTasks" options={{ title: "مهام اليوم", animation: "slide_from_right" }} />
      <Stack.Screen component={WeekPlanScreen} name="WeekPlan" options={{ title: "خطة الأسبوع", animation: "slide_from_right" }} />
      <Stack.Screen component={StudyPlanCreateScreen} name="StudyPlanCreate" options={{ title: "إنشاء خطة", animation: "slide_from_right" }} />
      <Stack.Screen
        component={StudyPlanDetailsScreen}
        name="StudyPlanDetails"
        options={{ title: "تفاصيل الخطة", animation: "slide_from_right" }}
      />
      <Stack.Screen
        component={StudyTaskDetailsScreen}
        name="StudyTaskDetails"
        options={{ title: "تفاصيل المهمة", animation: "slide_from_right" }}
      />
      <Stack.Screen component={ProfileScreen} name="Profile" options={{ title: "الملف الشخصي", animation: "slide_from_right" }} />
      <Stack.Screen
        component={EditProfileScreen}
        name="EditProfile"
        options={{ title: "تعديل الملف الشخصي", animation: "slide_from_right" }}
      />
      {featureFlags.organizations ? (
        <Stack.Screen component={JoinOrganizationScreen} name="JoinOrganization" options={{ title: "الانضمام لجهة تعليمية" }} />
      ) : null}
      <Stack.Screen component={AboutScreen} name="About" options={{ title: "حول برّاق", animation: "slide_from_right" }} />
      <Stack.Screen
        component={PrivacyPolicyScreen}
        name="PrivacyPolicy"
        options={{ title: "سياسة الخصوصية", animation: "slide_from_right" }}
      />
      <Stack.Screen component={TermsScreen} name="Terms" options={{ title: "شروط الاستخدام", animation: "slide_from_right" }} />
    </Stack.Navigator>
  );
};
