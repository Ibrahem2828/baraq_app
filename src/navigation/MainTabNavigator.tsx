import React from "react";
import { Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { HeaderActions } from "../components/layout/HeaderActions";
import { useAppTheme } from "../hooks/useAppTheme";
import { HomeScreen } from "../features/home/screens/HomeScreen";
import { QuizListScreen } from "../features/quizzes/screens/QuizListScreen";
import { SettingsScreen } from "../features/settings/screens/SettingsScreen";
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

const LibraryTab = () => {
  const navigation = useNavigation<StackNavigation>();
  return <SourcesScreen navigation={navigation} />;
};

const AccountTab = () => {
  const navigation = useNavigation<StackNavigation>();
  return <SettingsScreen navigation={navigation} />;
};

const tabMeta: Record<keyof AppTabParamList, { icon: string; title: string }> = {
  Home: { icon: "⌂", title: "الرئيسية" },
  Plans: { icon: "✓", title: "الخطط" },
  Quizzes: { icon: "?", title: "الاختبارات" },
  Library: { icon: "▤", title: "المكتبة" },
  Account: { icon: "●", title: "الحساب" },
};

export const MainTabNavigator = () => {
  const { colors } = useAppTheme();

  return (
    <Tab.Navigator
      initialRouteName="Home"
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
          tabBarIcon: ({ color }) => (
            <Text accessibilityElementsHidden style={{ color, fontSize: 20, lineHeight: 22 }}>
              {meta.icon}
            </Text>
          ),
        };
      }}
    >
      <Tab.Screen component={HomeTab} name="Home" options={{ title: tabMeta.Home.title }} />
      <Tab.Screen component={PlansTab} name="Plans" options={{ title: tabMeta.Plans.title }} />
      <Tab.Screen component={QuizzesTab} name="Quizzes" options={{ title: tabMeta.Quizzes.title }} />
      <Tab.Screen component={LibraryTab} name="Library" options={{ title: tabMeta.Library.title }} />
      <Tab.Screen component={AccountTab} name="Account" options={{ title: tabMeta.Account.title }} />
    </Tab.Navigator>
  );
};