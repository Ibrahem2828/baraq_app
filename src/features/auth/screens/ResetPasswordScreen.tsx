import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppPasswordInput } from "../../../components/forms";
import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import type { AuthStackParamList } from "../../../navigation/types";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { spacing } from "../../../theme";
import { usePasswordResetConfirmMutation } from "../api/authQueries";
import { AuthFormShell } from "../components/AuthFormShell";

type Props = NativeStackScreenProps<AuthStackParamList, "ResetPassword">;

const isValidResetParameter = (value: string): boolean => /^[A-Za-z0-9_-]{1,256}$/.test(value);

export const ResetPasswordScreen = ({ navigation, route }: Props) => {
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
        title="تعيين كلمة المرور"
      >
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <AppCard style={{ gap: spacing.lg }} variant="elevated">
              {completed ? (
                <View style={{ gap: spacing.md }}>
                  <AppText variant="body">تم تعيين كلمة المرور بنجاح.</AppText>
                  <AppButton
                    fullWidth
                    onPress={() => navigation.reset({ index: 0, routes: [{ name: "Login" }] })}
                    title="تسجيل الدخول"
                  />
                </View>
              ) : !hasValidLink ? (
                <View style={{ gap: spacing.md }}>
                  <AppText color="semantic.error" variant="body">
                    رابط إعادة التعيين غير صالح. اطلب رابطاً جديداً من شاشة تسجيل الدخول.
                  </AppText>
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
                    onChangeText={setPassword}
                    required
                    value={password}
                  />
                  <AppPasswordInput
                    label="تأكيد كلمة المرور"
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
                  {localError ? (
                    <AppText color="semantic.error" variant="bodySmall">{localError}</AppText>
                  ) : null}
                  {mutation.isError ? (
                    <AppText color="semantic.error" variant="bodySmall">{mutation.error.message}</AppText>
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