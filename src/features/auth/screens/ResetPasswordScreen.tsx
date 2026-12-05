import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppPasswordInput } from "../../../components/forms";
import { AppButton, AppCard, AppIcon, AppScreen, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AuthStackParamList } from "../../../navigation/types";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { radius, spacing, withOpacity } from "../../../theme";
import { usePasswordResetConfirmMutation } from "../api/authQueries";
import { AuthFormShell } from "../components/AuthFormShell";

type Props = NativeStackScreenProps<AuthStackParamList, "ResetPassword">;

const isValidResetParameter = (value: string): boolean => /^[A-Za-z0-9_-]{1,256}$/.test(value);

export const ResetPasswordScreen = ({ navigation, route }: Props) => {
  const { colors } = useAppTheme();
  const mutation = usePasswordResetConfirmMutation();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const hasValidLink =
    isValidResetParameter(route.params.uid) && isValidResetParameter(route.params.token);

  const submit = async () => {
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

    try {
      await mutation.mutateAsync({
        uid: route.params.uid,
        token: route.params.token,
        new_password: password,
      });
      setCompleted(true);
    } catch (error) {
      setLocalError(normalizeApiError(error).message);
    }
  };

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel="كلمة مرور جديدة"
        description="اختر كلمة مرور قوية لا تقل عن 10 أحرف."
        icon="lock-closed-outline"
        title="تعيين كلمة المرور"
      >
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled">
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
                  <AppText align="center" variant="body">تم تعيين كلمة المرور بنجاح.</AppText>
                  <AppButton
                    fullWidth
                    onPress={() => navigation.reset({ index: 0, routes: [{ name: "Login" }] })}
                    title="تسجيل الدخول"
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
                    <AppText color="semantic.error" style={{ flex: 1 }} variant="bodySmall">
                      رابط إعادة التعيين غير صالح. اطلب رابطاً جديداً من شاشة تسجيل الدخول.
                    </AppText>
                  </View>
                  <AppButton
                    fullWidth
                    onPress={() => navigation.reset({ index: 0, routes: [{ name: "ForgotPassword" }] })}
                    title="طلب رابط جديد"
                    variant="secondary"
                  />
                </View>
              ) : (
                <>
                  <AppPasswordInput
                    label="كلمة المرور الجديدة"
                    leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
                    onChangeText={setPassword}
                    required
                    value={password}
                  />
                  <AppPasswordInput
                    label="تأكيد كلمة المرور"
                    leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
                    onChangeText={setConfirmation}
                    required
                    value={confirmation}
                  />
                  <AppButton
                    disabled={mutation.isPending}
                    fullWidth
                    loading={mutation.isPending}
                    onPress={() => void submit()}
                    title="حفظ كلمة المرور"
                  />
                  {localError ?? mutation.error?.message ? (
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
                      <AppText color="semantic.error" style={{ flex: 1 }} variant="bodySmall">
                        {localError ?? mutation.error?.message}
                      </AppText>
                    </View>
                  ) : null}
                </>
              )}
            </AppCard>
          </ScrollView>
        </KeyboardAvoidingView>
      </AuthFormShell>
    </AppScreen>
  );
};