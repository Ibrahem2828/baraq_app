import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import { Pressable, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { AppPasswordInput, AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAuth } from "../../../hooks/useAuth";
import { AuthStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { AuthFormShell } from "../components/AuthFormShell";

const loginSchema = z.object({
  email: z.email("أدخل بريدًا إلكترونيًا صالحًا."),
  password: z.string().min(1, "أدخل كلمة المرور."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export const LoginScreen = ({ navigation }: Props) => {
  const { error, isLoading, login } = useAuth();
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
    try {
      await login(values);
    } catch {
      // Error state is normalized and displayed from useAuth.
    }
  });

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel="مرحلة المصادقة"
        description="سجّل دخولك إلى برّاق بحسابك. سيتم حفظ الجلسة بأمان ومزامنة ملفك الدراسي عند نجاح الدخول."
        footer={
          <View
            style={{
              flexDirection: getDirectionalRow(),
              justifyContent: "center",
              gap: spacing.xs,
            }}
          >
            <AppText color="text.secondary" variant="bodySmall">
              ليس لديك حساب؟
            </AppText>
            <Pressable onPress={() => navigation.navigate("Register")}>
              <AppText color="brand.primary" variant="bodySmall" weight="semiBold">
                أنشئ حسابًا
              </AppText>
            </Pressable>
          </View>
        }
        previewAction={() => navigation.navigate("DesignSystemPreview")}
        title="مرحبًا بعودتك"
      >
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="email"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                autoCapitalize="none"
                error={errors.email?.message}
                keyboardType="email-address"
                label="البريد الإلكتروني"
                onBlur={onBlur}
                onChangeText={onChange}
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
                error={errors.password?.message}
                label="كلمة المرور"
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="••••••••"
                value={value}
              />
            )}
          />

          <Pressable onPress={() => navigation.navigate("ForgotPassword")}>
            <AppText color="brand.primary" variant="label" weight="semiBold">
              نسيت كلمة المرور؟
            </AppText>
          </Pressable>

          {error ? (
            <AppText color="semantic.error" variant="bodySmall">
              {error.message}
            </AppText>
          ) : null}

          <AppButton
            fullWidth
            loading={isLoading}
            onPress={onSubmit}
            title="تسجيل الدخول"
          />

          <AppButton
            fullWidth
            onPress={() => navigation.navigate("ApiDebug")}
            title="API Debug"
            variant="ghost"
          />
        </AppCard>
      </AuthFormShell>
    </AppScreen>
  );
};
