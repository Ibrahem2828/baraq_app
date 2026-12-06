import React, { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { z } from "zod";

import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppIcon, AppScreen, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AuthStackParamList } from "../../../navigation/types";
import { radius, spacing, withOpacity } from "../../../theme";
import { usePasswordResetRequestMutation } from "../api/authQueries";
import { AuthFormShell } from "../components/AuthFormShell";
import { useAuthKeyboardHeader } from "../components/useAuthKeyboardHeader";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;

export const ForgotPasswordScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  useAuthKeyboardHeader(navigation);
  const resetMutation = usePasswordResetRequestMutation();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | undefined>();
  const submitting = useRef(false);

  const submit = async () => {
    if (submitting.current) return;
    const address = email.trim().toLowerCase();
    if (!z.email().safeParse(address).success) {
      setEmailError("أدخل بريدًا إلكترونيًا صالحًا.");
      setLocalError(null);
      return;
    }

    submitting.current = true;
    setEmailError(undefined);
    setLocalError(null);
    try {
      await resetMutation.mutateAsync({ email: address });
      setSent(true);
    } catch (error) {
      setLocalError(normalizeApiError(error).message);
    } finally {
      submitting.current = false;
    }
  };

  const visibleError = localError;

  return (
    <AppScreen backgroundColor="surface.background" padding={false}>
      <AuthFormShell
        badgeLabel="استعادة الوصول"
        description="سنرسل تعليمات الاستعادة إن كان البريد مرتبطًا بحساب. لا نكشف وجود الحساب حفاظًا على الخصوصية."
        icon="key-outline"
        title="استعادة كلمة المرور"
      >
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled">
            <AppCard style={{ gap: spacing.lg }} variant="elevated">
              {sent ? (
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
                  <AppText align="center" variant="body">
                    إذا كان الحساب موجودًا، أُرسلت تعليمات الاستعادة إلى بريدك.
                  </AppText>
                  <AppButton
                    fullWidth
                    onPress={() => navigation.navigate("Login")}
                    title="العودة لتسجيل الدخول"
                  />
                </View>
              ) : (
                <>
                  <AppTextInput
                    autoCapitalize="none"
                    error={emailError}
                    keyboardType="email-address"
                    label="البريد الإلكتروني"
                    leftElement={<AppIcon color="text.secondary" name="mail-outline" size={18} />}
                    onChangeText={(value) => {
                      setEmail(value);
                      setEmailError(undefined);
                      setLocalError(null);
                    }}
                    required
                    value={email}
                  />
                  <AppButton
                    disabled={!email.trim() || resetMutation.isPending}
                    fullWidth
                    loading={resetMutation.isPending}
                    onPress={() => void submit()}
                    title="إرسال التعليمات"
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
                      <AppText color="semantic.error" style={{ flex: 1 }} variant="bodySmall">
                        {visibleError}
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
