import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ForgotPasswordScreen } from "../features/auth/screens/ForgotPasswordScreen";
import { LoginScreen } from "../features/auth/screens/LoginScreen";
import { RegisterScreen } from "../features/auth/screens/RegisterScreen";
import { ResetPasswordScreen } from "../features/auth/screens/ResetPasswordScreen";
import { VerifyEmailScreen } from "../features/auth/screens/VerifyEmailScreen";
import { useAppTheme } from "../hooks/useAppTheme";
import { AuthStackParamList } from "./types";

const Stack = createNativeStackNavigator<AuthStackParamList>();
export const AuthNavigator = () => {
  const { colors } = useAppTheme();
  return <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.surface.card }, headerTintColor: colors.text.primary, headerShadowVisible: false, headerTitleAlign: "center", animation: "fade_from_bottom", contentStyle: { backgroundColor: colors.surface.background } }}>
    <Stack.Screen component={LoginScreen} name="Login" options={{ title: "تسجيل الدخول" }} />
    <Stack.Screen component={RegisterScreen} name="Register" options={{ title: "إنشاء حساب" }} />
    <Stack.Screen
      component={VerifyEmailScreen}
      name="VerifyEmail"
      options={({ route }) => ({
        title: route.params.channel === "sms" ? "تأكيد رقم الجوال" : "تأكيد البريد الإلكتروني",
      })}
    />
    <Stack.Screen component={ForgotPasswordScreen} name="ForgotPassword" options={{ title: "استعادة كلمة المرور" }} />
    <Stack.Screen component={ResetPasswordScreen} name="ResetPassword" options={{ title: "تعيين كلمة مرور جديدة" }} />
  </Stack.Navigator>;
};
