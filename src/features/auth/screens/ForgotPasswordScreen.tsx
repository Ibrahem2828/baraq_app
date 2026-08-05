import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { AppTextInput } from "../../../components/forms";
import { AppButton, AppCard, AppScreen, AppText } from "../../../components/ui";
import type { AuthStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { usePasswordResetRequestMutation } from "../api/authQueries";
import { AuthFormShell } from "../components/AuthFormShell";

type Props = NativeStackScreenProps<AuthStackParamList, "ForgotPassword">;
export const ForgotPasswordScreen = ({ navigation }: Props) => {
  const resetMutation = usePasswordResetRequestMutation();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const submit = async () => { if (!email.trim()) return; try { await resetMutation.mutateAsync({ email: email.trim() }); setSent(true); } catch (error) { setLocalError(normalizeApiError(error).message); } };
  return <AppScreen backgroundColor="surface.background" padding={false}><AuthFormShell badgeLabel="استعادة الوصول" description="سنرسل تعليمات الاستعادة إن كان البريد مرتبطًا بحساب. لا نكشف وجود الحساب حفاظًا على الخصوصية." title="استعادة كلمة المرور"><KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}><ScrollView keyboardShouldPersistTaps="handled"><AppCard style={{ gap: spacing.lg }} variant="elevated">{sent ? <View style={{ gap: spacing.md }}><AppText variant="body">إذا كان الحساب موجودًا، أُرسلت تعليمات الاستعادة إلى بريدك.</AppText><AppButton fullWidth onPress={() => navigation.navigate("Login")} title="العودة لتسجيل الدخول" /></View> : <><AppTextInput autoCapitalize="none" keyboardType="email-address" label="البريد الإلكتروني" onChangeText={setEmail} required value={email} /><AppButton disabled={!email.trim() || resetMutation.isPending} fullWidth loading={resetMutation.isPending} onPress={() => void submit()} title="إرسال التعليمات" />{localError ? <AppText color="semantic.error" variant="bodySmall">{localError}</AppText> : null}{resetMutation.isError ? <AppText color="semantic.error" variant="bodySmall">{resetMutation.error.message}</AppText> : null}</>}</AppCard></ScrollView></KeyboardAvoidingView></AuthFormShell></AppScreen>;
};