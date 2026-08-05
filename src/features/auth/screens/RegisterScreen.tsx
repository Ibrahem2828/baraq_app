import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { AppPasswordInput, AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { useAuth } from "../../../hooks/useAuth";
import { AuthStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { AuthFormShell } from "../components/AuthFormShell";

const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, "أدخل الاسم الكامل كما سيظهر في الحساب."),
    email: z.email("أدخل بريدًا إلكترونيًا صالحًا."),
    phone_number: z.string().trim().optional(),
    password: z.string().min(8, "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل."),
    password_confirm: z.string().min(1, "أعد كتابة كلمة المرور."),
  })
  .refine((values) => values.password === values.password_confirm, {
    message: "كلمتا المرور غير متطابقتين.",
    path: ["password_confirm"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

type Props = NativeStackScreenProps<AuthStackParamList, "Register">;

export const RegisterScreen = ({ navigation }: Props) => {
  const { error, isLoading, register } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const visibleError = submitError ?? error?.message;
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
    try {
      await register({
        ...values,
        phone_number: values.phone_number?.trim() || undefined,
      });
    } catch (error) {
      setSubmitError(normalizeApiError(error).message);
    }
  });

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel="حساب جديد"
        description="أنشئ حسابك في برّاق. بعد نجاح التسجيل سيتم تسجيل دخولك تلقائيًا بنفس بيانات النموذج."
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
            <Pressable onPress={() => navigation.navigate("Login")}>
              <AppText color="brand.primary" variant="bodySmall" weight="semiBold">
                تسجيل الدخول
              </AppText>
            </Pressable>
          </View>
        }
        title="إنشاء حساب جديد"
      >
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="full_name"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.full_name?.message}
                label="الاسم الكامل"
                onBlur={onBlur}
                onChangeText={onChange}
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
            name="phone_number"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.phone_number?.message}
                helperText="اختياري."
                keyboardType="phone-pad"
                label="رقم الهاتف"
                onBlur={onBlur}
                onChangeText={onChange}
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
                error={errors.password?.message}
                label="كلمة المرور"
                onBlur={onBlur}
                onChangeText={onChange}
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
                onBlur={onBlur}
                onChangeText={onChange}
                placeholder="••••••••"
                value={value}
              />
            )}
          />

          {visibleError ? (
            <AppText color="semantic.error" variant="bodySmall">
              {visibleError}
            </AppText>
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
