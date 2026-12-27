import { ui, uiLocale } from "../../../config/language";
import React from "react";
import { FlatList, RefreshControl, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { FadeInView } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppIcon,
  AppText,
  type AppIconName,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader, BaraqSkeleton } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { radius, spacing } from "../../../theme";
import { useSupportTicketsQuery } from "../api/supportQueries";
import { formatMessageCount, supportCategoryLabel } from "../utils/supportLabels";

type Props = NativeStackScreenProps<AppStackParamList, "SupportTickets">;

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

export const SupportTicketsScreen = ({ navigation }: Props) => {
  const ticketsQuery = useSupportTicketsQuery({ page_size: 30 });
  const tickets = ticketsQuery.data?.results ?? [];

  if (ticketsQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background" padding={false}>
        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          <BaraqSkeleton height={28} width="50%" />
          <BaraqSkeleton height={50} style={{ borderRadius: radius.lg }} />
          {[0, 1, 2].map((key) => (
            <BaraqSkeleton height={92} key={key} style={{ borderRadius: radius.xl }} />
          ))}
        </View>
      </AppShell>
    );
  }

  if (ticketsQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={ticketsQuery.error.message}
          onAction={() => void ticketsQuery.refetch()}
          title={ui("تعذر تحميل الدعم")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" padding={false}>
      <FlatList
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        data={tickets}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <AppEmptyState
            actionLabel={ui("إنشاء تذكرة")}
            description={ui("أرسل لنا تفاصيل المشكلة أو الاستفسار، وسنرد داخل التذكرة.")}
            onAction={() => navigation.navigate("SupportTicketCreate")}
            title={ui("لا توجد تذاكر")}
          />
        }
        ListHeaderComponent={
          <View style={{ gap: spacing.md, marginBottom: spacing.md }}>
            <AppCard style={{ gap: spacing.sm }}>
              <AppText weight="bold">{ui("الأسئلة الشائعة")}</AppText>
              <AppText weight="semiBold">{ui("كيف أرفع مصدرًا؟")}</AppText>
              <AppText color="text.muted">{ui("افتح مشروعك واختر «رفع مصدر». تظهر الصيغ المتاحة وحدّ الحجم قبل اختيار الملف.")}</AppText>
              <AppText weight="semiBold">{ui("أين أتابع طلب الشحن؟")}</AppText>
              <AppText color="text.muted">{ui("افتح الاشتراك والتوكنز ثم محفظة التوكنات وراجع طلبات الشحن باستخدام رقم التحويل.")}</AppText>
            </AppCard>
            <BaraqSectionHeader
              action={
                <AppButton
                  leftIcon={<AppIcon color="text.inverse" name="add-circle-outline" size={16} />}
                  onPress={() => navigation.navigate("SupportTicketCreate")}
                  size="sm"
                  title={ui("تذكرة جديدة")}
                />
              }
              showThread={false}
              title={ui("الدعم الفني")}
            />
          </View>
        }
        refreshControl={
          <RefreshControl onRefresh={() => void ticketsQuery.refetch()} refreshing={ticketsQuery.isRefetching} />
        }
        renderItem={({ item, index }) => {
          const status = ticketStatusVisual(item.status);

          return (
            <FadeInView delay={index * 60} fromY={12}>
              <AppCard
                onPress={() => navigation.navigate("SupportTicketDetails", { ticketId: item.id })}
                style={{ gap: spacing.sm }}
                variant="elevated"
              >
                <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm, justifyContent: "space-between" }}>
                  <AppText style={{ flex: 1 }} variant="title" weight="bold">{item.subject}</AppText>
                  <AppBadge
                    icon={<AppIcon color={status.color} name={status.icon} size={13} />}
                    label={status.label}
                    tone={status.tone}
                  />
                </View>
                <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
                  <AppIcon color="text.muted" name="chatbubbles-outline" size={14} />
                  <AppText color="text.secondary" variant="bodySmall">
                    {supportCategoryLabel(item.category)} · {formatMessageCount(item.message_count)}
                  </AppText>
                </View>
                <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
                  <AppIcon color="text.muted" name="refresh-outline" size={13} />
                  <AppText color="text.muted" variant="caption">{ui("آخر تحديث:")}{" "}{new Date(item.updated_at).toLocaleString(uiLocale())}
                  </AppText>
                </View>
              </AppCard>
            </FadeInView>
          );
        }}
      />
    </AppShell>
  );
};
