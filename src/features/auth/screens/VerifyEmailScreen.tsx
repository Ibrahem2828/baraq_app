import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppIcon, AppScreen, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAuth } from "../../../hooks/useAuth";
import { AuthStackParamList } from "../../../navigation/types";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";
import { useResendEmailOTPMutation } from "../api/authQueries";
import { AuthFormShell } from "../components/AuthFormShell";

const verifySchema = z.object({
  code: z.string().regex(/^\d{6}$/, "أدخل رمز التحقق المكوّن من 6 أرقام."),
});

type VerifyFormValues = z.infer<typeof verifySchema>;
type Props = NativeStackScreenProps<AuthStackParamList, "VerifyEmail">;

export const VerifyEmailScreen = ({ navigation, route }: Props) => {
  const { colors } = useAppTheme();
  const { error, isLoading, verifyEmail } = useAuth();
  const resendMutation = useResendEmailOTPMutation();
  const [cooldown, setCooldown] = useState(60);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const email = route.params.email.trim().toLowerCase();
  const visibleError = submitError ?? error?.message;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyFormValues>({ defaultValues: { code: "" }, resolver: zodResolver(verifySchema) });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const onSubmit = handleSubmit(async ({ code }) => {
    setSubmitError(null);
    try {
      await verifyEmail({ email, code });
    } catch (unknownError) {
      setSubmitError(normalizeApiError(unknownError).message);
    }
  });

  const onResend = async () => {
    setSubmitError(null);
    setNotice(null);
    try {
      await resendMutation.mutateAsync({ email });
      setNotice("تم إرسال رمز تحقق جديد إلى بريدك الإلكتروني.");
      setCooldown(60);
    } catch (unknownError) {
      const normalized = normalizeApiError(unknownError);
      setSubmitError(normalized.message);
      if (normalized.retryAfterSeconds) setCooldown(normalized.retryAfterSeconds);
    }
  };

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel="تأكيد الحساب"
        description={`أدخل رمز التحقق المكوّن من 6 أرقام الذي أرسلناه إلى ${email}.`}
        footer={
          <Pressable onPress={() => navigation.navigate("Login")}>
            <AppText color="brand.primary" variant="bodySmall" weight="semiBold">
              العودة إلى تسجيل الدخول
            </AppText>
          </Pressable>
        }
        icon="mail-unread-outline"
        title="تحقق من بريدك الإلكتروني"
      >
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="code"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.code?.message}
                keyboardType="number-pad"
                label="رمز التحقق"
                leftElement={<AppIcon color="text.secondary" name="keypad-outline" size={18} />}
                maxLength={6}
                onBlur={onBlur}
                onChangeText={(text) => onChange(text.replace(/\D/g, ""))}
                placeholder="000000"
                value={value}
              />
            )}
          />

          {visibleError ? (
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm, borderRadius: radius.lg, padding: spacing.md, backgroundColor: withOpacity(colors.semantic.error, 10) }}>
              <AppIcon color="semantic.error" name="alert-circle-outline" size={18} />
              <AppText color="semantic.error" style={{ flex: 1 }} variant="bodySmall">{visibleError}</AppText>
            </View>
          ) : null}

          {notice ? <AppText color="semantic.success" variant="bodySmall">{notice}</AppText> : null}

          <AppButton fullWidth loading={isLoading} onPress={onSubmit} title="تأكيد البريد الإلكتروني" />
          <AppButton
            disabled={cooldown > 0 || resendMutation.isPending}
            fullWidth
            loading={resendMutation.isPending}
            onPress={onResend}
            title={cooldown > 0 ? `إعادة الإرسال بعد ${cooldown} ثانية` : "إعادة إرسال الرمز"}
            variant="secondary"
          />
        </AppCard>
      </AuthFormShell>
    </AppScreen>
  );
};
