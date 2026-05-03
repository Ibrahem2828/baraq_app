import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { ApiDebugScreen } from "../features/debug/screens/ApiDebugScreen";
import { DesignSystemPreviewScreen } from "../features/designSystem/screens/DesignSystemPreviewScreen";
import { ForgotPasswordScreen } from "../features/auth/screens/ForgotPasswordScreen";
import { LoginScreen } from "../features/auth/screens/LoginScreen";
import { RegisterScreen } from "../features/auth/screens/RegisterScreen";
import { theme } from "../theme";
import { AuthStackParamList } from "./types";

const Stack = createNativeStackNavigator<AuthStackParamList>();

export const AuthNavigator = () => (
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
