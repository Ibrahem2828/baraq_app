import { ui } from "../config/language";
import React from "react";
import { useNavigation } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { HeaderActions } from "../components/layout/HeaderActions";
import { AppIcon, type AppIconName } from "../components/ui/AppIcon";
import { useAppTheme } from "../hooks/useAppTheme";
import { useLanguage } from "../store/language";
import { HomeScreen } from "../features/home/screens/HomeScreen";
import { QuizListScreen } from "../features/quizzes/screens/QuizListScreen";
import { SettingsScreen } from "../features/settings/screens/SettingsScreen";
import { SummariesScreen } from "../features/summaries/screens/SummariesScreen";
import { SourcesScreen } from "../features/sources/screens/SourcesScreen";
import { StudyPlansScreen } from "../features/studyPlans/screens/StudyPlansScreen";
import type { AppStackParamList, AppTabParamList } from "./types";

const Tab = createBottomTabNavigator<AppTabParamList>();
type StackNavigation = NativeStackNavigationProp<AppStackParamList>;

const HomeTab = () => {
  const navigation = useNavigation<StackNavigation>();
  return <HomeScreen navigation={navigation} />;
};

const PlansTab = () => {
  const navigation = useNavigation<StackNavigation>();
  return <StudyPlansScreen navigation={navigation} />;
};

const QuizzesTab = () => {
  const navigation = useNavigation<StackNavigation>();
  return <QuizListScreen navigation={navigation} />;
};

const SummariesTab = () => {
  // SummariesScreen types its prop against the "Summaries" stack route; inside
  // a tab there is no stack route object, and only navigation is used.
  const navigation = useNavigation<NativeStackNavigationProp<AppStackParamList, "Summaries">>();
  return <SummariesScreen navigation={navigation} route={{ key: "Summaries", name: "Summaries", params: undefined }} />;
};

const LibraryTab = () => {
  const navigation = useNavigation<StackNavigation>();
  return <SourcesScreen navigation={navigation} />;
};

const AccountTab = () => {
  const navigation = useNavigation<StackNavigation>();
  return <SettingsScreen navigation={navigation} />;
};

const tabMeta: Record<
  keyof AppTabParamList,
  { icon: AppIconName; iconActive: AppIconName; title: string }
> = {
  Home: { icon: "home-outline", iconActive: "home", title: "برّاق" },
  Plans: { icon: "checkmark-circle-outline", iconActive: "checkmark-circle", title: "خطتي" },
  Summaries: { icon: "document-text-outline", iconActive: "document-text", title: "خُلاصتي" },
  Quizzes: { icon: "help-circle-outline", iconActive: "help-circle", title: "اختباراتي" },
  Library: { icon: "library-outline", iconActive: "library", title: "مكتبتي" },
  Account: { icon: "person-circle-outline", iconActive: "person-circle", title: "الإعدادات" },
};

export const MainTabNavigator = () => {
  const { colors } = useAppTheme();
  const language = useLanguage(state => state.language);

  return (
    <Tab.Navigator
      initialRouteName="Home"
      // Android Back on any other tab goes to Home first; Back on Home leaves the app (MOB-P01-008).
      backBehavior="initialRoute"
      screenOptions={({ route }) => {
        const meta = tabMeta[route.name];

        return {
          headerStyle: { backgroundColor: colors.surface.background },
          headerTintColor: colors.text.primary,
          headerTitleStyle: { textAlign: "auto", writingDirection: language === "ar" ? "rtl" : "ltr" },
          headerShadowVisible: false,
          headerRight: () => <HeaderActions />,
          tabBarActiveTintColor: colors.brand.primary,
          tabBarInactiveTintColor: colors.text.muted,
          tabBarHideOnKeyboard: true,
          tabBarLabel: meta.title,
          tabBarStyle: { display: "none",
            backgroundColor: colors.surface.card,
            borderTopColor: colors.surface.border,
            paddingTop: 6,
          },
          tabBarIcon: ({ color, focused }) => (
            <AppIcon color={color} name={focused ? meta.iconActive : meta.icon} size={22} />
          ),
        };
      }}
    >
      <Tab.Screen component={HomeTab} name="Home" options={{ title: ui(tabMeta.Home.title) }} />
      <Tab.Screen component={PlansTab} name="Plans" options={{ title: ui(tabMeta.Plans.title) }} />
      <Tab.Screen component={SummariesTab} name="Summaries" options={{ title: ui(tabMeta.Summaries.title) }} />
      <Tab.Screen component={QuizzesTab} name="Quizzes" options={{ title: ui(tabMeta.Quizzes.title) }} />
      <Tab.Screen component={LibraryTab} name="Library" options={{ title: ui(tabMeta.Library.title) }} />
      <Tab.Screen component={AccountTab} name="Account" options={{ title: ui(tabMeta.Account.title) }} />
    </Tab.Navigator>
  );
};
