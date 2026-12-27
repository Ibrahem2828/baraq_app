import { ui , uiFormat } from "../../../config/language";
import { zodResolver } from "@hookform/resolvers/zod";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React, { useEffect, useRef, useState } from "react";
import { AppState, Pressable, View } from "react-native";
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
import { useAuthKeyboardHeader } from "../components/useAuthKeyboardHeader";
import { authFeedback } from "../authFeedback";
import { createCodeGate, normalizeEmailCode, retryDelay, secondsLeft, verificationFeedback } from "../emailCode";

const verifySchema = z.object({
  code: z.string().regex(/^\d{6}$/, "أدخل رمز التحقق المكوّن من 6 أرقام."),
});

type VerifyFormValues = z.infer<typeof verifySchema>;
type Props = NativeStackScreenProps<AuthStackParamList, "VerifyEmail">;

export const VerifyEmailScreen = ({ navigation, route }: Props) => {
  useAuthKeyboardHeader(navigation);
  const { colors } = useAppTheme();
  const { isLoading, verifyEmail } = useAuth();
  const [runExclusive] = useState(createCodeGate);
  const resendMutation = useResendEmailOTPMutation();
  const initialWait = route.params.resendAfter ?? 60;
  const resendAt = useRef(Date.now() + initialWait * 1000);
  const [cooldown, setCooldown] = useState(initialWait);
  const waiting = cooldown > 0;
  const startWait = (seconds?: number) => {
    const delay = retryDelay(seconds);
    resendAt.current = Date.now() + delay * 1000;
    setCooldown(delay);
  };
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const email = route.params.email.trim().toLowerCase();
  const isSms = route.params.channel === "sms";
  const phone = route.params.phoneLastDigits;
  const destination = phone ? `رقمك المنتهي بـ \u2066${phone}\u2069` : "جوالك";
  const busy = isLoading || resendMutation.isPending;
  const {
    control,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm<VerifyFormValues>({ defaultValues: { code: "" }, resolver: zodResolver(verifySchema) });

  useEffect(() => {
    if (!waiting) return;
    const update = () => setCooldown(secondsLeft(resendAt.current, Date.now()));
    const timer = setInterval(update, 1000);
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") update();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [waiting]);

  const onSubmit = handleSubmit(({ code }) => runExclusive(async () => {
    if (busy) return;
    setNotice(null);
    setSubmitError(null);
    try {
      await verifyEmail({ email, code });
    } catch (unknownError) {
      setSubmitError(verificationFeedback(normalizeApiError(unknownError)));
    }
  }));

  const onResend = () => runExclusive(async () => {
    if (busy || waiting || Date.now() < resendAt.current) return;
    setSubmitError(null);
    setNotice(null);
    try {
      const pending = await resendMutation.mutateAsync({ email });
      resetField("code");
      startWait(pending?.resend_after_seconds);
      setNotice(isSms ? "تم طلب رمز جديد عبر SMS." : "تم قبول طلب إعادة الإرسال. تحقّق من بريدك الإلكتروني.");
    } catch (unknownError) {
      const normalized = normalizeApiError(unknownError);
      if (normalized.backendCode === "otp_restart_required") {
        navigation.replace("Register");
        return;
      }
      if (normalized.code === "RATE_LIMIT" || normalized.retryAfterSeconds) {
        startWait(normalized.retryAfterSeconds);
      }
      setSubmitError(authFeedback(normalized, "تعذّر طلب رمز جديد. حاول لاحقًا."));
    }
  });

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel={ui("تأكيد الحساب")}
        description={isSms
          ? uiFormat("أدخل رمز التحقق المكوّن من 6 أرقام المرسل عبر SMS إلى {0}.", destination)
          : uiFormat("أدخل رمز التحقق المكوّن من 6 أرقام لبريدك ⁦{0}⁩.", email)}
        footer={
          <Pressable accessibilityRole="button" hitSlop={10} disabled={busy} onPress={() => navigation.reset({ index: 0, routes: [{ name: "Login" }] })}>
            <AppText color="brand.primary" variant="bodySmall" weight="semiBold">{ui("العودة إلى تسجيل الدخول")}</AppText>
          </Pressable>
        }
        icon={isSms ? "phone-portrait-outline" : "mail-unread-outline"}
        title={isSms ? ui("تحقّق من رقم جوالك") : ui("تحقق من بريدك الإلكتروني")}
      >
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          <Controller
            control={control}
            name="code"
            render={({ field: { onBlur, onChange, value } }) => (
              <AppTextInput
                error={errors.code?.message}
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                accessibilityHint={ui("رمز تحقق مكوّن من 6 أرقام. يمكنك لصقه.")}
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => void onSubmit()}
                testID="verify-code"
                inputDirection="ltr"
                disabled={busy}
                keyboardType="number-pad"
                label={ui("رمز التحقق")}
                inputStyle={{ textAlign: "center", fontSize: 20, letterSpacing: 8 }}
                maxLength={6}
                onBlur={onBlur}
                onChangeText={(text) => {
                  setSubmitError(null);
                  setNotice(null);
                  onChange(normalizeEmailCode(text));
                }}
                placeholder="000000"
                value={value}
              />
            )}
          />

          {submitError ? (
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm, borderRadius: radius.lg, padding: spacing.md, backgroundColor: withOpacity(colors.semantic.error, 10) }}>
              <AppIcon color="semantic.error" name="alert-circle-outline" size={18} />
              <AppText accessibilityRole="alert" accessibilityLiveRegion="polite" color="semantic.error" style={{ flex: 1 }} variant="bodySmall">{ui(submitError)}</AppText>
            </View>
          ) : null}

          {notice ? <AppText accessibilityLiveRegion="polite" color="semantic.success" variant="bodySmall">{ui(notice)}</AppText> : null}

          {!isSms && <AppButton disabled={busy} variant="ghost" title={ui("تعديل البريد الإلكتروني")} onPress={() => navigation.replace("Register")} />}
          <AppButton testID="verify-submit" disabled={busy} fullWidth loading={isLoading} onPress={onSubmit} title={isSms ? ui("تأكيد رقم الجوال") : ui("تأكيد البريد الإلكتروني")} />
          <AppButton
            testID="verify-resend"
            disabled={waiting || busy}
            fullWidth
            loading={resendMutation.isPending}
            onPress={onResend}
            title={cooldown > 0 ? uiFormat("إعادة الإرسال بعد {0} ثانية", cooldown) : ui("إعادة إرسال الرمز")}
            variant="secondary"
          />
        </AppCard>
      </AuthFormShell>
    </AppScreen>
  );
};
