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
import { asciiDigits, authFeedback, validPhone } from "../authFeedback";
import { AuthFormShell } from "../components/AuthFormShell";
import { useAuthKeyboardHeader } from "../components/useAuthKeyboardHeader";

const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, "أدخل الاسم الكامل كما سيظهر في الحساب.").max(255, "الاسم طويل جدًا."),
    email: z.string().trim().pipe(z.email("أدخل بريدًا إلكترونيًا صالحًا.").max(254, "البريد الإلكتروني طويل جدًا.")),
    phone_number: z.string().trim().optional().refine(validPhone, "تحقّق من رقم الهاتف أو اتركه فارغًا."),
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
  const [accepted, accept] = useState(false);
  const submitting = useRef(false);
  const visibleError = submitError;
  const {
    control,
    handleSubmit,
    setError,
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
    if (!accepted) {
      setSubmitError("يرجى الموافقة على الشروط وسياسة الخصوصية للمتابعة.");
      return;
    }
    submitting.current = true;
    setSubmitError(null);
    try {
      const email = values.email.trim().toLowerCase();
      const pending = await register({
        ...values,
        email,
        phone_number: asciiDigits(values.phone_number ?? "") || undefined,
      });
      navigation.replace("VerifyEmail", {
        email: pending.email,
        channel: pending.verification_channel,
        phoneLastDigits: pending.phone_last_digits,
        resendAfter: pending.resend_after_seconds,
      });
    } catch (error) {
      const normalized = normalizeApiError(error);
      if (normalized.backendCode === "otp_phone_required") {
        setError("phone_number", { message: "أدخل رقم جوال سوري صالح لاستلام رمز التحقق." });
        return;
      }
      if (normalized.backendCode === "otp_resend_cooldown") {
        setSubmitError("انتظر انتهاء مهلة إعادة الإرسال ثم أعد محاولة التسجيل.");
        return;
      }
      setSubmitError(authFeedback(normalized, "تعذّر إنشاء الحساب. راجع البيانات أو جرّب استعادة كلمة المرور."));
    } finally {
      submitting.current = false;
    }
  });

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel={ui("حساب جديد")}
        description={ui("أنشئ حسابك وأكّده برمز التحقق.")}
        footer={
          <View
            style={{
              flexDirection: getDirectionalRow(),
              justifyContent: "center",
              gap: spacing.xs,
            }}
          >
            <AppText color="text.secondary" variant="bodySmall">{ui("لديك حساب بالفعل؟")}</AppText>
            <Pressable accessibilityRole="button" hitSlop={10} disabled={isLoading} onPress={() => navigation.navigate("Login")}>
              <AppText color="brand.primary" variant="bodySmall" weight="semiBold">{ui("تسجيل الدخول")}</AppText>
            </Pressable>
          </View>
        }
        icon="person-add-outline"
        title={ui("إنشاء حساب جديد")}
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
                label={ui("الاسم الكامل")}
                leftElement={<AppIcon color="text.secondary" name="person-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={(text) => { onChange(text); setSubmitError(null); }}
                placeholder={ui("الاسم كما سيظهر في حسابك")}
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
                autoCorrect={false}
                testID="register-email"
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
            name="phone_number"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                autoComplete="tel"
                error={errors.phone_number?.message}
                helperText={ui("أدخل رقم جوال سوري لاستلام رمز SMS عند تفعيل هذه القناة.")}
                keyboardType="phone-pad"
                label={ui("رقم الهاتف")}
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
                helperText={ui("10 أحرف على الأقل.")}
                label={ui("كلمة المرور")}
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
                autoComplete="new-password"
                testID="register-confirm"
                returnKeyType="done"
                onSubmitEditing={() => void onSubmit()}
                error={errors.password_confirm?.message}
                label={ui("تأكيد كلمة المرور")}
                leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
                onBlur={onBlur}
                onChangeText={(text) => { onChange(text); setSubmitError(null); }}
                placeholder="••••••••"
                value={value}
              />
            )}
          />

          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: accepted }}
            disabled={isLoading} onPress={() => { accept(!accepted); setSubmitError(null); }}
            style={{ minHeight: 44, flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
            <AppIcon name={accepted ? "checkbox" : "square-outline"} color="brand.primary" size={24} />
            <AppText style={{ flex: 1 }} variant="bodySmall">{ui("أوافق على الشروط وسياسة الخصوصية.")}</AppText>
          </Pressable>
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap" }}>
            <AppButton size="sm" variant="ghost" title={ui("الشروط")} onPress={() => navigation.navigate("Terms")} />
            <AppButton size="sm" variant="ghost" title={ui("سياسة الخصوصية")} onPress={() => navigation.navigate("PrivacyPolicy")} />
          </View>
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
            testID="register-submit"
            onPress={onSubmit}
            title={ui("إنشاء الحساب")}
          />
        </AppCard>
      </AuthFormShell>
    </AppScreen>
  );
};
