import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppButton, AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useAddSupportMessageMutation, useCloseSupportTicketMutation, useSupportTicketQuery } from "../api/supportQueries";

type Props = NativeStackScreenProps<AppStackParamList, "SupportTicketDetails">;
export const SupportTicketDetailsScreen = ({ route }: Props) => {
  const ticketId = route.params.ticketId;
  const ticketQuery = useSupportTicketQuery(ticketId);
  const addMessage = useAddSupportMessageMutation();
  const closeTicket = useCloseSupportTicketMutation();
  const [body, setBody] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  if (ticketQuery.isLoading) return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل التذكرة..." size="large" style={{ flex: 1 }} /></AppShell>;
  if (ticketQuery.isError || !ticketQuery.data) return <AppShell backgroundColor="surface.background"><AppErrorState description={ticketQuery.error?.message ?? "تعذر تحميل التذكرة."} onAction={() => void ticketQuery.refetch()} title="تعذر تحميل التذكرة" /></AppShell>;
  const ticket = ticketQuery.data;
  const closed = ticket.status === "closed";
  const submitMessage = async () => { setLocalError(null); if (!body.trim()) { setLocalError("اكتب ردًا قبل الإرسال."); return; } try { await addMessage.mutateAsync({ ticketId, payload: { body: body.trim() } }); setBody(""); } catch (error) { setLocalError(normalizeApiError(error).message); } };
  return <AppShell backgroundColor="surface.background"><KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}><ScrollView contentContainerStyle={{ gap: spacing.lg }} keyboardShouldPersistTaps="handled"><AppCard style={{ gap: spacing.sm }} variant="elevated"><View style={{ flexDirection: "row-reverse", justifyContent: "space-between", gap: spacing.sm }}><AppText style={{ flex: 1 }} variant="title" weight="bold">{ticket.subject}</AppText><AppBadge label={ticket.status} tone={closed ? "neutral" : "blue"} /></View><AppText color="text.secondary" variant="bodySmall">{ticket.category}</AppText></AppCard><View style={{ gap: spacing.md }}>{ticket.messages.map((message) => <AppCard key={message.id} style={{ gap: spacing.xs }} variant="default"><AppText variant="bodySmall" weight="semiBold">{message.sender_name}</AppText><AppText variant="body">{message.body}</AppText><AppText color="text.muted" variant="caption">{new Date(message.created_at).toLocaleString("ar")}</AppText></AppCard>)}</View>{!closed ? <View style={{ gap: spacing.md }}><AppTextInput label="ردك" multiline onChangeText={setBody} value={body} /><AppButton disabled={addMessage.isPending} fullWidth loading={addMessage.isPending} onPress={() => void submitMessage()} title="إرسال الرد" /><AppButton disabled={closeTicket.isPending} fullWidth loading={closeTicket.isPending} onPress={() => void closeTicket.mutate(ticketId)} title="إغلاق التذكرة" variant="ghost" /></View> : <AppText color="text.muted" variant="bodySmall">هذه التذكرة مغلقة ولا يمكن إضافة ردود جديدة.</AppText>}{localError ? <AppErrorState compact description={localError} title="تعذر إرسال الرد" /> : null}{addMessage.isError ? <AppErrorState compact description={addMessage.error.message} title="تعذر إرسال الرد" /> : null}</ScrollView></KeyboardAvoidingView></AppShell>;
};