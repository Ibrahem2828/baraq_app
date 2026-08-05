import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import { AppButton, AppChip, AppErrorState, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { spacing } from "../../../theme";
import { useCreateSupportTicketMutation } from "../api/supportQueries";

type Props = NativeStackScreenProps<AppStackParamList, "SupportTicketCreate">;

const ticketCategories = [
  { value: "technical", label: "تقني" },
  { value: "account", label: "الحساب" },
  { value: "billing", label: "الفوترة" },
  { value: "content", label: "المحتوى" },
  { value: "ai_result", label: "نتيجة ذكية" },
  { value: "other", label: "أخرى" },
] as const;

export const SupportTicketCreateScreen = ({ navigation }: Props) => {
  const createTicket = useCreateSupportTicketMutation();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<(typeof ticketCategories)[number]["value"]>("other");
  const [message, setMessage] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const submit = async () => {
    setLocalError(null);

    if (!subject.trim() || !message.trim()) {
      setLocalError("اكتب عنواناً ورسالة قبل الإرسال.");
      return;
    }

    try {
      const ticket = await createTicket.mutateAsync({
        subject: subject.trim(),
        category,
        message: message.trim(),
      });
      navigation.replace("SupportTicketDetails", { ticketId: ticket.id });
    } catch (error) {
      setLocalError(normalizeApiError(error).message);
    }
  };

  return (
    <AppShell backgroundColor="surface.background">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ gap: spacing.lg }} keyboardShouldPersistTaps="handled">
          <AppText variant="h2" weight="bold">إنشاء تذكرة دعم</AppText>
          <AppText color="text.secondary" variant="bodySmall">
            لا تضع كلمات مرور أو رموز دخول في الرسالة.
          </AppText>

          <AppTextInput label="العنوان" onChangeText={setSubject} required value={subject} />

          <View style={{ gap: spacing.xs }}>
            <AppText variant="label" weight="medium">التصنيف</AppText>
            <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
              {ticketCategories.map((item) => (
                <AppChip
                  key={item.value}
                  label={item.label}
                  onPress={() => setCategory(item.value)}
                  selected={category === item.value}
                />
              ))}
            </View>
          </View>

          <AppTextInput label="الرسالة" multiline onChangeText={setMessage} required value={message} />

          <AppButton
            disabled={createTicket.isPending}
            fullWidth
            loading={createTicket.isPending}
            onPress={() => void submit()}
            title="إرسال التذكرة"
          />

          {localError ? <AppErrorState compact description={localError} title="تحقق من التذكرة" /> : null}
          {createTicket.isError ? (
            <AppErrorState compact description={createTicket.error.message} title="تعذر إرسال التذكرة" />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </AppShell>
  );
};