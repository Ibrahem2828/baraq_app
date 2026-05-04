import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { useAppTheme } from "../hooks/useAppTheme";
import { ApiDebugScreen } from "../features/debug/screens/ApiDebugScreen";
import { DesignSystemPreviewScreen } from "../features/designSystem/screens/DesignSystemPreviewScreen";
import { ForgotPasswordScreen } from "../features/auth/screens/ForgotPasswordScreen";
import { LoginScreen } from "../features/auth/screens/LoginScreen";
import { RegisterScreen } from "../features/auth/screens/RegisterScreen";
import { AuthStackParamList } from "./types";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => {
  const { colors } = useAppTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface.card,
        },
        headerTintColor: colors.text.primary,
        headerShadowVisible: false,
        headerTitleAlign: "center",
        animation: "fade_from_bottom",
        contentStyle: {
          backgroundColor: colors.surface.background,
        },
      }}
    >
      <Stack.Screen component={LoginScreen} name="Login" options={{ title: "تسجيل الدخول" }} />
      <Stack.Screen component={RegisterScreen} name="Register" options={{ title: "إنشاء حساب" }} />
      <Stack.Screen
        component={ForgotPasswordScreen}
        name="ForgotPassword"
        options={{ title: "استعادة كلمة المرور" }}
      />
      <Stack.Screen component={ApiDebugScreen} name="ApiDebug" options={{ title: "API Debug" }} />
      <Stack.Screen
        component={DesignSystemPreviewScreen}
        name="DesignSystemPreview"
        options={{ title: "Design System Preview" }}
      />
    </Stack.Navigator>
  );
};
