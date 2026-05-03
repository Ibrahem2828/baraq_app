import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ApiDebugScreen } from "../features/debug/screens/ApiDebugScreen";
import { DesignSystemPreviewScreen } from "../features/designSystem/screens/DesignSystemPreviewScreen";
import { HomeScreen } from "../features/home/screens/HomeScreen";
import { EditProfileScreen } from "../features/profile/screens/EditProfileScreen";
import { ProfileScreen } from "../features/profile/screens/ProfileScreen";
import { QuizCreateScreen } from "../features/quizzes/screens/QuizCreateScreen";
import { QuizDetailsScreen } from "../features/quizzes/screens/QuizDetailsScreen";
import { QuizListScreen } from "../features/quizzes/screens/QuizListScreen";
import { QuizResultScreen } from "../features/quizzes/screens/QuizResultScreen";
import { QuizSolveScreen } from "../features/quizzes/screens/QuizSolveScreen";
import { AboutScreen } from "../features/settings/screens/AboutScreen";
import { PrivacyPolicyScreen } from "../features/settings/screens/PrivacyPolicyScreen";
import { SettingsScreen } from "../features/settings/screens/SettingsScreen";
import { TermsScreen } from "../features/settings/screens/TermsScreen";
import { StudyPlanCreateScreen } from "../features/studyPlans/screens/StudyPlanCreateScreen";
import { StudyPlanDetailsScreen } from "../features/studyPlans/screens/StudyPlanDetailsScreen";
import { StudyPlansScreen } from "../features/studyPlans/screens/StudyPlansScreen";
import { StudyTaskDetailsScreen } from "../features/studyPlans/screens/StudyTaskDetailsScreen";
import { TodayTasksScreen } from "../features/studyPlans/screens/TodayTasksScreen";
import { WeekPlanScreen } from "../features/studyPlans/screens/WeekPlanScreen";
import { theme } from "../theme";
import { AppStackParamList } from "./types";

const Stack = createNativeStackNavigator<AppStackParamList>();

export const AppNavigator = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: theme.colors.surface.card,
      },
      headerTintColor: theme.colors.text.primary,
      headerShadowVisible: false,
      headerTitleAlign: "center",
      contentStyle: {
        backgroundColor: theme.colors.surface.background,
      },
    }}
  >
    <Stack.Screen component={HomeScreen} name="Home" options={{ title: "الرئيسية" }} />
    <Stack.Screen component={TodayTasksScreen} name="TodayTasks" options={{ title: "مهام اليوم" }} />
    <Stack.Screen component={WeekPlanScreen} name="WeekPlan" options={{ title: "خطة الأسبوع" }} />
    <Stack.Screen
      component={StudyPlansScreen}
      name="StudyPlans"
      options={{ title: "خططي الدراسية" }}
    />
    <Stack.Screen
      component={StudyPlanCreateScreen}
      name="StudyPlanCreate"
      options={{ title: "إنشاء خطة" }}
    />
    <Stack.Screen
      component={StudyPlanDetailsScreen}
      name="StudyPlanDetails"
      options={{ title: "تفاصيل الخطة" }}
    />
    <Stack.Screen
      component={StudyTaskDetailsScreen}
      name="StudyTaskDetails"
      options={{ title: "تفاصيل المهمة" }}
    />
    <Stack.Screen component={QuizListScreen} name="QuizList" options={{ title: "اختباراتي" }} />
    <Stack.Screen component={QuizCreateScreen} name="QuizCreate" options={{ title: "إنشاء اختبار" }} />
    <Stack.Screen
      component={QuizDetailsScreen}
      name="QuizDetails"
      options={{ title: "تفاصيل الاختبار" }}
    />
    <Stack.Screen component={QuizSolveScreen} name="QuizSolve" options={{ title: "حل الاختبار" }} />
    <Stack.Screen component={QuizResultScreen} name="QuizResult" options={{ title: "النتيجة" }} />
    <Stack.Screen component={ProfileScreen} name="Profile" options={{ title: "الملف الشخصي" }} />
    <Stack.Screen
      component={EditProfileScreen}
      name="EditProfile"
      options={{ title: "تعديل الملف الشخصي" }}
    />
    <Stack.Screen component={SettingsScreen} name="Settings" options={{ title: "الإعدادات" }} />
    <Stack.Screen component={ApiDebugScreen} name="ApiDebug" options={{ title: "API Debug" }} />
    <Stack.Screen component={AboutScreen} name="About" options={{ title: "حول برّاق" }} />
    <Stack.Screen
      component={PrivacyPolicyScreen}
      name="PrivacyPolicy"
      options={{ title: "سياسة الخصوصية" }}
    />
    <Stack.Screen component={TermsScreen} name="Terms" options={{ title: "شروط الاستخدام" }} />
    <Stack.Screen
      component={DesignSystemPreviewScreen}
      name="DesignSystemPreview"
      options={{ title: "Design System Preview" }}
    />
  </Stack.Navigator>
);
