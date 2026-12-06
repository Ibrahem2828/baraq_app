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
import { AuthFormShell } from "../components/AuthFormShell";
import { useAuthKeyboardHeader } from "../components/useAuthKeyboardHeader";

const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, "أدخل الاسم الكامل كما سيظهر في الحساب."),
    email: z.email("أدخل بريدًا إلكترونيًا صالحًا."),
    phone_number: z.string().trim().optional(),
    password: z.string().min(10, "يجب أن تتكون كلمة المرور من 10 أحرف على الأقل."),
    password_confirm: z.string().min(1, "أعد كتابة كلمة المرور."),
  })
  .refine((values) => values.password === values.password_confirm, {
    message: "كلمتا المرور غير متطابقتين.",
    path: ["password_confirm"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export const RegisterScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  useAuthKeyboardHeader(navigation);
  const { isLoading, register } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submitting = useRef(false);
  const visibleError = submitError;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      full_name: "",
      email: "",
      phone_number: "",
      password: "",
      password_confirm: "",
    },
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    if (submitting.current) return;
    submitting.current = true;
    setSubmitError(null);
    try {
      const email = values.email.trim().toLowerCase();
      await register({
        ...values,
        email,
        phone_number: values.phone_number?.trim() || undefined,
      });
      navigation.replace("VerifyEmail", { email });
    } catch (error) {
      const normalized = normalizeApiError(error);
      setSubmitError(normalized.code === "CONFLICT"
        ? "يوجد حساب بهذه البيانات. سجّل الدخول أو استعد كلمة المرور."
        : normalized.code === "VALIDATION" ? "تحقّق من بيانات الحساب ثم حاول مجددًا." : normalized.message);
    } finally {
      submitting.current = false;
    }
  });

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel="حساب جديد"
        description="أنشئ حسابك، ثم أكّد بريدك برمز التحقق."
        footer={
          <View
            style={{
              flexDirection: getDirectionalRow(),
              justifyContent: "center",
              gap: spacing.xs,
            }}
          >
            <AppText color="text.secondary" variant="bodySmall">
              لديك حساب بالفعل؟
            </AppText>
            <Pressable accessibilityRole="button" hitSlop={10} onPress={() => navigation.navigate("Login")}>
              <AppText color="brand.primary" variant="bodySmall" weight="semiBold">
                تسجيل الدخول
              </AppText>
            </Pressable>
          </View>
        }
        icon="person-add-outline"
        title="إنشاء حساب جديد"
      >
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="full_name"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                autoComplete="name"
                autoCapitalize="words"
                error={errors.full_name?.message}
                label="الاسم الكامل"
                leftElement={<AppIcon color="text.secondary" name="person-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={(text) => { onChange(text); setSubmitError(null); }}
                placeholder="الاسم كما سيظهر في حسابك"
                value={value}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                autoCapitalize="none"
                autoComplete="email"
                error={errors.email?.message}
                keyboardType="email-address"
                label="البريد الإلكتروني"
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
            name="phone_number"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                autoComplete="tel"
                error={errors.phone_number?.message}
                helperText="اختياري."
                keyboardType="phone-pad"
                label="رقم الهاتف"
                leftElement={<AppIcon color="text.secondary" name="call-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={(text) => { onChange(text); setSubmitError(null); }}
                placeholder="+9639XXXXXXXX"
                value={value ?? ""}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppPasswordInput
                autoComplete="new-password"
                error={errors.password?.message}
                helperText="10 أحرف على الأقل."
                label="كلمة المرور"
                leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={(text) => { onChange(text); setSubmitError(null); }}
                placeholder="••••••••"
                value={value}
              />
            )}
          />

          <Controller
            control={control}
            name="password_confirm"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppPasswordInput
                error={errors.password_confirm?.message}
                label="تأكيد كلمة المرور"
                leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={(text) => { onChange(text); setSubmitError(null); }}
                placeholder="••••••••"
                value={value}
              />
            )}
          />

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
                {visibleError}
              </AppText>
            </View>
          ) : null}

          <AppButton
            fullWidth
            loading={isLoading}
            onPress={onSubmit}
            title="إنشاء الحساب"
          />
        </AppCard>
      </AuthFormShell>
    </AppScreen>
  );
};
