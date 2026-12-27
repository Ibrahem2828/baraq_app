import { ui } from "../../../config/language";
import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { AppPasswordInput, AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppIcon, AppScreen, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { useAuth } from "../../../hooks/useAuth";
import { AuthStackParamList } from "../../../navigation/types";
import { radius, spacing, withOpacity } from "../../../theme";
import { authFeedback } from "../authFeedback";
import { AuthFormShell } from "../components/AuthFormShell";
import { useAuthKeyboardHeader } from "../components/useAuthKeyboardHeader";

const loginSchema = z.object({
  email: z.string().trim().pipe(z.email("أدخل بريدًا إلكترونيًا صالحًا.")),
  password: z.string().min(1, "أدخل كلمة المرور."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export const LoginScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  useAuthKeyboardHeader(navigation);
  const { isLoading, login } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submitting = useRef(false);
  const visibleError = submitError;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: "",
      password: "",
    },
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    if (submitting.current) return;
    submitting.current = true;
    setSubmitError(null);
    try {
      await login({ ...values, email: values.email.trim() });
    } catch (error) {
      const normalized = normalizeApiError(error);
      if (normalized.backendCode === "email_not_verified") {
        navigation.navigate("VerifyEmail", { email: values.email.trim().toLowerCase() });
        return;
      }
      setSubmitError(normalized.code === "UNAUTHORIZED" || normalized.code === "VALIDATION" ? "تحقّق من البريد الإلكتروني وكلمة المرور ثم حاول مجددًا." : authFeedback(normalized, "تعذّر تسجيل الدخول. حاول مجددًا."));
    } finally {
      submitting.current = false;
    }
  });

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel={ui("مرحلة المصادقة")}
        description={ui("سجّل دخولك لمتابعة مشاريعك وملفاتك الدراسية.")}
        footer={
          <View
            style={{
              flexDirection: getDirectionalRow(),
              justifyContent: "center",
              gap: spacing.xs,
            }}
          >
            <AppText color="text.secondary" variant="bodySmall">{ui("ليس لديك حساب؟")}</AppText>
            <Pressable accessibilityRole="button" hitSlop={10} testID="open-register" disabled={isLoading} onPress={() => navigation.navigate("Register")}>
              <AppText color="brand.primary" variant="bodySmall" weight="semiBold">{ui("أنشئ حسابًا")}</AppText>
            </Pressable>
          </View>
        }
        icon="log-in-outline"
        title={ui("مرحبًا بعودتك")}
      >
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="email"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                testID="login-email"
                error={errors.email?.message}
                keyboardType="email-address"
                label={ui("البريد الإلكتروني")}
                leftElement={<AppIcon color="text.secondary" name="mail-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={(text) => { onChange(text); setSubmitError(null); }}
                placeholder="student@example.com"
                value={value}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppPasswordInput
                autoComplete="password"
                testID="login-password"
                returnKeyType="done"
                onSubmitEditing={() => void onSubmit()}
                error={errors.password?.message}
                label={ui("كلمة المرور")}
                leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={(text) => { onChange(text); setSubmitError(null); }}
                placeholder="••••••••"
                value={value}
              />
            )}
          />

          <Pressable accessibilityRole="button" hitSlop={10} testID="open-recovery" disabled={isLoading} onPress={() => navigation.navigate("ForgotPassword")}>
            <AppText color="brand.primary" variant="label" weight="semiBold">{ui("نسيت كلمة المرور؟")}</AppText>
          </Pressable>

          {visibleError ? (
            <View
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                gap: spacing.sm,
                borderRadius: radius.lg,
                padding: spacing.md,
                backgroundColor: withOpacity(colors.semantic.error, 10),
              }}
            >
              <AppIcon color="semantic.error" name="alert-circle-outline" size={18} />
              <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error" style={{ flex: 1 }} variant="bodySmall">
                {ui(visibleError)}
              </AppText>
            </View>
          ) : null}

          <AppButton
            fullWidth
            loading={isLoading}
            testID="login-submit"
            onPress={onSubmit}
            title={ui("تسجيل الدخول")}
          />
        </AppCard>
      </AuthFormShell>
    </AppScreen>
  );
};
