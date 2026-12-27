import { ui } from "../../../config/language";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { AppPasswordInput } from "../../../components/forms";
import { AppButton, AppCard, AppIcon, AppScreen, AppText } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AppStackParamList } from "../../../navigation/types";
import { radius, spacing, withOpacity } from "../../../theme";
import { useChangePasswordMutation } from "../api/authQueries";

type Props = NativeStackScreenProps<AppStackParamList, "ChangePassword">;

export const ChangePasswordScreen = ({ navigation }: Props) => {
  const { colors } = useAppTheme();
  const mutation = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = async () => {
    setLocalError(null);

    if (newPassword.length < 10) {
      setLocalError("يجب أن تكون كلمة المرور الجديدة 10 أحرف على الأقل.");
      return;
    }

    if (newPassword !== confirmation) {
      setLocalError("كلمتا المرور غير متطابقتين.");
      return;
    }

    try {
      await mutation.mutateAsync({ current_password: currentPassword, new_password: newPassword });
      navigation.goBack();
    } catch (error) {
      setLocalError(normalizeApiError(error).message);
    }
  };

  const visibleError = localError ?? mutation.error?.message;

  return (
    <AppScreen backgroundColor="surface.background">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: spacing.lg }}>
          <BaraqSectionHeader
            description={ui("اختر كلمة مرور جديدة قوية لا تقل عن 10 أحرف لحماية حسابك.")}
            title={ui("تغيير كلمة المرور")}
          />

          <AppCard style={{ gap: spacing.lg }} variant="elevated">
            <AppPasswordInput
              label={ui("كلمة المرور الحالية")}
              leftElement={<AppIcon color="text.secondary" name="lock-closed-outline" size={18} />}
              onChangeText={setCurrentPassword}
              required
              value={currentPassword}
            />
            <AppPasswordInput
              label={ui("كلمة المرور الجديدة")}
              leftElement={<AppIcon color="text.secondary" name="key-outline" size={18} />}
              onChangeText={setNewPassword}
              required
              value={newPassword}
            />
            <AppPasswordInput
              label={ui("تأكيد كلمة المرور الجديدة")}
              leftElement={<AppIcon color="text.secondary" name="key-outline" size={18} />}
              onChangeText={setConfirmation}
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
                  {ui(visibleError)}
                </AppText>
              </View>
            ) : null}
          </AppCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </AppScreen>
  );
};
