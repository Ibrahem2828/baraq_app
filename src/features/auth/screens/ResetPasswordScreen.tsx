import { ui } from "../../../config/language";
import React, { useRef, useState } from "react";
import { View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppPasswordInput } from "../../../components/forms";
import { AppButton, AppCard, AppIcon, AppScreen, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AuthStackParamList } from "../../../navigation/types";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { radius, spacing, withOpacity } from "../../../theme";
import { usePasswordResetConfirmMutation } from "../api/authQueries";
import { authFeedback, validResetParameter } from "../authFeedback";
import { AuthFormShell } from "../components/AuthFormShell";
import { useAuthKeyboardHeader } from "../components/useAuthKeyboardHeader";

type Props = NativeStackScreenProps<AuthStackParamList, "ResetPassword">;

export const ResetPasswordScreen = ({ navigation, route }: Props) => {
  const { colors } = useAppTheme();
  useAuthKeyboardHeader(navigation);
  const submitting = useRef(false);
  const mutation = usePasswordResetConfirmMutation();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const hasValidLink =
    validResetParameter(route.params?.uid) && validResetParameter(route.params?.token);

  const submit = async () => {
    if (submitting.current || completed || mutation.isPending) return;
    setLocalError(null);

    if (!hasValidLink) {
      setLocalError("رابط إعادة التعيين غير صالح أو غير مكتمل.");
      return;
    }

    if (password.length < 10) {
      setLocalError("يجب أن تتكون كلمة المرور من 10 أحرف على الأقل.");
      return;
    }

    if (password !== confirmation) {
      setLocalError("كلمتا المرور غير متطابقتين.");
      return;
    }

    submitting.current = true;
    try {
      await mutation.mutateAsync({
        uid: route.params.uid,
        token: route.params.token,
        new_password: password,
      });
      setPassword("");
      setConfirmation("");
      setCompleted(true);
    } catch (error) {
      setLocalError(authFeedback(normalizeApiError(error), "راجع كلمة المرور أو اطلب رابطًا جديدًا إذا انتهت صلاحيته."));
      submitting.current = false;
    }
  };

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel={ui("كلمة مرور جديدة")}
        description={ui("اختر كلمة مرور قوية لا تقل عن 10 أحرف.")}
        icon="lock-closed-outline"
        title={ui("تعيين كلمة المرور")}
      >
        <AppCard style={{ gap: spacing.lg }} variant="elevated">
          {completed ? (
            <View style={{ alignItems: "center", gap: spacing.md }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: radius.full,
                  backgroundColor: colors.semantic.successLight,
                }}
              >
                <AppIcon color="semantic.success" name="checkmark-circle-outline" size={28} />
              </View>
              <AppText accessibilityLiveRegion="polite" align="center" variant="body">{ui("تم تعيين كلمة المرور بنجاح.")}</AppText>
              <AppButton
                fullWidth
                onPress={() => navigation.reset({ index: 0, routes: [{ name: "Login" }] })}
                title={ui("تسجيل الدخول")}
              />
            </View>
          ) : !hasValidLink ? (
            <View style={{ gap: spacing.md }}>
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
                <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error" style={{ flex: 1 }} variant="bodySmall">{ui("رابط إعادة التعيين غير صالح. اطلب رابطاً جديداً من شاشة تسجيل الدخول.")}</AppText>
              </View>
              <AppButton
                fullWidth
                onPress={() => navigation.reset({ index: 0, routes: [{ name: "ForgotPassword" }] })}
                title={ui("طلب رابط جديد")}
                variant="secondary"
              />
            </View>
          ) : (
            <>
              <AppPasswordInput
                autoComplete="new-password"
                disabled={mutation.isPending}
                label={ui("كلمة المرور الجديدة")}
                leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
                onChangeText={(value) => { setLocalError(null); setPassword(value); }}
                required
                value={password}
              />
              <AppPasswordInput
                autoComplete="new-password"
                disabled={mutation.isPending}
                returnKeyType="done"
                onSubmitEditing={() => void submit()}
                label={ui("تأكيد كلمة المرور")}
                leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
                onChangeText={(value) => { setLocalError(null); setConfirmation(value); }}
                required
                value={confirmation}
              />
              <AppButton
                disabled={mutation.isPending}
                fullWidth
                loading={mutation.isPending}
                onPress={() => void submit()}
                title={ui("حفظ كلمة المرور")}
              />
              {localError ? (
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
                    {localError}
                  </AppText>
                </View>
              ) : null}
            </>
          )}
        </AppCard>
      </AuthFormShell>
    </AppScreen>
  );
};
