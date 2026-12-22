import React from "react";
import { useNavigation } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { HeaderActions } from "../components/layout/HeaderActions";
import { AppIcon, type AppIconName } from "../components/ui/AppIcon";
import { isCharacterAvailable } from "../config/featureFlags";
import { useAppTheme } from "../hooks/useAppTheme";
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
  Home: { icon: "home-outline", iconActive: "home", title: "الرئيسية" },
  Plans: { icon: "checkmark-circle-outline", iconActive: "checkmark-circle", title: "خطتي" },
  Summaries: { icon: "document-text-outline", iconActive: "document-text", title: "خُلاصتي" },
  Quizzes: { icon: "help-circle-outline", iconActive: "help-circle", title: "اختباراتي" },
  Library: { icon: "library-outline", iconActive: "library", title: "مكتبتي" },
  Account: { icon: "person-circle-outline", iconActive: "person-circle", title: "حسابي" },
};

export const MainTabNavigator = () => {
  const { colors } = useAppTheme();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      // Android Back on any other tab goes to Home first; Back on Home leaves the app (MOB-P01-008).
      backBehavior="initialRoute"
      screenOptions={({ route }) => {
        const meta = tabMeta[route.name];

        return {
          headerStyle: { backgroundColor: colors.surface.card },
          headerTintColor: colors.text.primary,
          headerTitleAlign: "center",
          headerShadowVisible: false,
          headerRight: () => <HeaderActions />,
          tabBarActiveTintColor: colors.brand.primary,
          tabBarInactiveTintColor: colors.text.muted,
          tabBarHideOnKeyboard: true,
          tabBarLabel: meta.title,
          tabBarStyle: {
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
      <Tab.Screen component={HomeTab} name="Home" options={{ title: tabMeta.Home.title }} />
      <Tab.Screen component={PlansTab} name="Plans" options={{ title: tabMeta.Plans.title }} />
      {isCharacterAvailable("kholasa") ? (
        <Tab.Screen component={SummariesTab} name="Summaries" options={{ title: tabMeta.Summaries.title }} />
      ) : null}
      {isCharacterAvailable("fahes") ? (
        <Tab.Screen component={QuizzesTab} name="Quizzes" options={{ title: tabMeta.Quizzes.title }} />
      ) : null}
      <Tab.Screen component={LibraryTab} name="Library" options={{ title: tabMeta.Library.title }} />
      <Tab.Screen component={AccountTab} name="Account" options={{ title: tabMeta.Account.title }} />
    </Tab.Navigator>
  );
};