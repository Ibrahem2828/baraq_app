import { ui } from "../config/language";
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { TermsScreen } from "../features/settings/screens/TermsScreen";
import { PrivacyPolicyScreen } from "../features/settings/screens/PrivacyPolicyScreen";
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
  return <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.surface.background }, headerTintColor: colors.text.primary, headerShadowVisible: false, headerTitleAlign: "center", animation: "fade_from_bottom", contentStyle: { backgroundColor: colors.surface.background } }}>
    <Stack.Screen component={LoginScreen} name="Login" options={{ title: ui("تسجيل الدخول") }} />
    <Stack.Screen component={TermsScreen} name="Terms" options={{ title: ui("شروط الاستخدام") }} />
    <Stack.Screen component={PrivacyPolicyScreen} name="PrivacyPolicy" options={{ title: ui("سياسة الخصوصية") }} />
    <Stack.Screen component={RegisterScreen} name="Register" options={{ title: ui("إنشاء حساب") }} />
    <Stack.Screen
      component={VerifyEmailScreen}
      name="VerifyEmail"
      options={({ route }) => ({
        title: route.params.channel === "sms" ? ui("تأكيد رقم الجوال") : ui("تأكيد البريد الإلكتروني"),
      })}
    />
    <Stack.Screen component={ForgotPasswordScreen} name="ForgotPassword" options={{ title: ui("استعادة كلمة المرور") }} />
    <Stack.Screen component={ResetPasswordScreen} name="ResetPassword" options={{ title: ui("تعيين كلمة مرور جديدة") }} />
  </Stack.Navigator>;
};
