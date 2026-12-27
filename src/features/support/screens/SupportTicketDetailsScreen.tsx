import { ui, uiLocale } from "../../../config/language";
import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { FadeInView } from "../../../components/animated";
import { AppTextInput } from "../../../components/forms";
import { AppShell } from "../../../components/layout";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppErrorState,
  AppIcon,
  AppText,
  type AppIconName,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSkeleton } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { radius, spacing } from "../../../theme";
import { useAddSupportMessageMutation, useCloseSupportTicketMutation, useSupportTicketQuery } from "../api/supportQueries";
import { supportCategoryLabel } from "../utils/supportLabels";

type Props = NativeStackScreenProps<AppStackParamList, "SupportTicketDetails">;

type TicketStatusVisual = { icon: AppIconName; color: string; tone: "blue" | "gold" | "neutral"; label: string };

const ticketStatusVisual = (status: string): TicketStatusVisual => {
  if (status === "closed") {
    return { icon: "checkmark-done-circle", color: "text.secondary", tone: "neutral", label: "مغلقة" };
  }
  if (status === "waiting_user") {
    return { icon: "time-outline", color: "semantic.warning", tone: "gold", label: "بانتظار ردك" };
  }
  return { icon: "chatbubble-ellipses-outline", color: "brand.blue", tone: "blue", label: "مفتوحة" };
};

export const SupportTicketDetailsScreen = ({ route }: Props) => {
  const ticketId = route.params.ticketId;
  const ticketQuery = useSupportTicketQuery(ticketId);
  const addMessage = useAddSupportMessageMutation();
  const closeTicket = useCloseSupportTicketMutation();
  const [body, setBody] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  if (ticketQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background" padding={false}>
        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          <BaraqSkeleton height={72} style={{ borderRadius: radius.xl }} />
          <BaraqSkeleton height={64} style={{ borderRadius: radius.xl }} />
          <BaraqSkeleton height={64} style={{ borderRadius: radius.xl }} />
        </View>
      </AppShell>
    );
  }

  if (ticketQuery.isError || !ticketQuery.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={ticketQuery.error?.message ?? ui("تعذر تحميل التذكرة.")}
          onAction={() => void ticketQuery.refetch()}
          title={ui("تعذر تحميل التذكرة")}
        />
      </AppShell>
    );
  }

  const ticket = ticketQuery.data;
  const closed = ticket.status === "closed";
  const status = ticketStatusVisual(ticket.status);

  const submitMessage = async () => {
    setLocalError(null);

    if (!body.trim()) {
      setLocalError("اكتب ردًا قبل الإرسال.");
      return;
    }

    try {
      await addMessage.mutateAsync({ ticketId, payload: { body: body.trim() } });
      setBody("");
    } catch (error) {
      setLocalError(normalizeApiError(error).message);
    }
  };

  const confirmClose = () =>
    Alert.alert("إغلاق التذكرة؟", "لن تتمكن من إضافة ردود جديدة بعد الإغلاق.", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "إغلاق التذكرة",
        style: "destructive",
        onPress: () => {
          setLocalError(null);
          closeTicket.mutate(ticketId, { onError: (error) => setLocalError(error.message) });
        },
      },
    ]);

  return (
    <AppShell backgroundColor="surface.background">
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ gap: spacing.lg }} keyboardShouldPersistTaps="handled">
          <AppCard style={{ gap: spacing.sm }} variant="elevated">
            <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm, justifyContent: "space-between" }}>
              <AppText style={{ flex: 1 }} variant="title" weight="bold">{ticket.subject}</AppText>
              <AppBadge
                icon={<AppIcon color={status.color} name={status.icon} size={13} />}
                label={status.label}
                tone={status.tone}
              />
            </View>
            <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
              <AppIcon color="text.muted" name="pricetag-outline" size={14} />
              <AppText color="text.secondary" variant="bodySmall">{supportCategoryLabel(ticket.category)}</AppText>
            </View>
          </AppCard>

          <View style={{ gap: spacing.md }}>
            {ticket.messages.map((message, index) => (
              <FadeInView delay={index * 60} fromY={10} key={message.id}>
                <AppCard style={{ gap: spacing.xs }} variant="default">
                  <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
                    <AppIcon color="text.secondary" name="person-circle-outline" size={16} />
                    <AppText variant="bodySmall" weight="semiBold">{message.sender_name}</AppText>
                  </View>
                  <AppText variant="body">{message.body}</AppText>
                  <AppText color="text.muted" variant="caption">
                    {new Date(message.created_at).toLocaleString(uiLocale())}
                  </AppText>
                </AppCard>
              </FadeInView>
            ))}
          </View>

          {!closed ? (
            <View style={{ gap: spacing.md }}>
              <AppTextInput label={ui("ردك")} multiline onChangeText={setBody} value={body} />
              <AppButton
                disabled={addMessage.isPending}
                fullWidth
                leftIcon={<AppIcon color="text.inverse" name="send-outline" size={17} />}
                loading={addMessage.isPending}
                onPress={() => void submitMessage()}
                title={ui("إرسال الرد")}
              />
              <AppButton
                disabled={closeTicket.isPending}
                fullWidth
                leftIcon={<AppIcon color="brand.primary" name="checkmark-done-outline" size={17} />}
                loading={closeTicket.isPending}
                onPress={confirmClose}
                title={ui("إغلاق التذكرة")}
                variant="ghost"
              />
            </View>
          ) : (
            <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
              <AppIcon color="text.muted" name="lock-closed-outline" size={14} />
              <AppText color="text.muted" variant="bodySmall">{ui("هذه التذكرة مغلقة ولا يمكن إضافة ردود جديدة.")}</AppText>
            </View>
          )}

          {localError ? <AppErrorState compact description={localError} title={ui("تعذر إكمال الطلب")} /> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </AppShell>
  );
};
