import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { AppPasswordInput } from "../../../components/forms";
import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useChangePasswordMutation } from "../api/authQueries";

type Props = NativeStackScreenProps<AppStackParamList, "ChangePassword">;
export const ChangePasswordScreen = ({ navigation }: Props) => {
  const mutation = useChangePasswordMutation();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const submit = async () => { setLocalError(null); if (newPassword.length < 10) { setLocalError("يجب أن تكون كلمة المرور الجديدة 10 أحرف على الأقل."); return; } if (newPassword !== confirmation) { setLocalError("كلمتا المرور غير متطابقتين."); return; } try { await mutation.mutateAsync({ current_password: currentPassword, new_password: newPassword }); navigation.goBack(); } catch (error) { setLocalError(normalizeApiError(error).message); } };
  return <AppScreen backgroundColor="surface.background"><KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}><ScrollView keyboardShouldPersistTaps="handled"><AppCard style={{ gap: spacing.lg }} variant="elevated"><AppText variant="h2" weight="bold">تغيير كلمة المرور</AppText><AppPasswordInput label="كلمة المرور الحالية" onChangeText={setCurrentPassword} required value={currentPassword} /><AppPasswordInput label="كلمة المرور الجديدة" onChangeText={setNewPassword} required value={newPassword} /><AppPasswordInput label="تأكيد كلمة المرور الجديدة" onChangeText={setConfirmation} required value={confirmation} /><AppButton disabled={mutation.isPending} fullWidth loading={mutation.isPending} onPress={() => void submit()} title="حفظ كلمة المرور" />{localError ? <AppText color="semantic.error" variant="bodySmall">{localError}</AppText> : null}{mutation.isError ? <AppText color="semantic.error" variant="bodySmall">{mutation.error.message}</AppText> : null}</AppCard></ScrollView></KeyboardAvoidingView></AppScreen>;
};