import { ui, uiLocale } from "../../../config/language";
import React, { useState } from "react";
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
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AppStackParamList } from "../../../navigation/types";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { radius, spacing, withOpacity } from "../../../theme";
import { openAIResultReference } from "../../aiJobs/utils/aiJobRouter";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "../api/notificationsQueries";
import { useActivityPreferences } from "./NotificationPreferencesScreen";
import type { AppNotification } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "Notifications">;

type ResultReference = {
  result_type: string | undefined;
  result_id: string | number | undefined;
};

type NotificationVisual = { icon: AppIconName; color: string };

const notificationVisual = (category: string): NotificationVisual => {
  const value = category.toLowerCase();

  if (value.includes("error") || value.includes("fail")) {
    return { icon: "close-circle", color: "semantic.error" };
  }
  if (value.includes("warn")) {
    return { icon: "warning", color: "semantic.warning" };
  }
  if (value.includes("success") || value.includes("complete") || value.includes("result")) {
    return { icon: "checkmark-circle", color: "semantic.success" };
  }
  return { icon: "information-circle", color: "semantic.info" };
};

const readResultReference = (notification: AppNotification): ResultReference => ({
  result_type: typeof notification.data.result_type === "string" ? notification.data.result_type : undefined,
  result_id:
    typeof notification.data.result_id === "string" || typeof notification.data.result_id === "number"
      ? notification.data.result_id
      : undefined,
});

export const NotificationsScreen = ({ navigation }: Props) => {
  const { resolveColor } = useAppTheme();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(1);
  const notificationsQuery = useNotificationsQuery({ page, page_size: 30, unread: unreadOnly || undefined });
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllReadMutation = useMarkAllNotificationsReadMutation();
  const [notice, setNotice] = useState<string | null>(null);
  const { hidden, inAppEnabled } = useActivityPreferences();
  const notifications = inAppEnabled
    ? (notificationsQuery.data?.results ?? []).filter(item => !hidden.includes(item.category))
    : [];

  const openNotification = async (notification: AppNotification) => {
    setNotice(null);

    // Marking as read is best effort: the student still reaches the result when it fails.
    let markFailure: string | null = null;
    if (!notification.is_read) {
      try {
        await markReadMutation.mutateAsync(notification.id);
      } catch (error) {
        markFailure = normalizeApiError(error).message;
      }
    }

    const reference = readResultReference(notification);
    if (reference.result_type || reference.result_id !== undefined) {
      const outcome = openAIResultReference(navigation, reference);
      if (!outcome.opened) {
        setNotice(outcome.message);
        return;
      }
    }

    if (markFailure) {
      setNotice(markFailure);
    }
  };

  const markAllRead = async () => {
    setNotice(null);

    try {
      await markAllReadMutation.mutateAsync();
    } catch (error) {
      setNotice(normalizeApiError(error).message);
    }
  };

  if (notificationsQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background" padding={false}>
        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          <BaraqSkeleton height={28} width="50%" />
          {[0, 1, 2, 3].map((key) => (
            <BaraqSkeleton height={92} key={key} style={{ borderRadius: radius.xl }} />
          ))}
        </View>
      </AppShell>
    );
  }

  if (notificationsQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={notificationsQuery.error.message}
          onAction={() => void notificationsQuery.refetch()}
          title={ui("تعذر تحميل الإشعارات")}
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" padding={false}>
      <FlatList
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        data={notifications}
        ListFooterComponent={
          <View style={{ gap: spacing.sm }}>
            {page > 1 && <AppButton title={ui("السابق")} variant="ghost" onPress={() => setPage(page - 1)} />}
            {notificationsQuery.data?.next && <AppButton title={ui("التالي")} variant="ghost" onPress={() => setPage(page + 1)} />}
          </View>
        }
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <AppEmptyState
            description={ui("ستظهر هنا الإشعارات المتعلقة بخططك ونتائجك وحسابك.")}
            title={unreadOnly ? ui("لا توجد إشعارات غير مقروءة") : ui("لا توجد إشعارات")}
          />
        }
        ListHeaderComponent={
          <View style={{ gap: spacing.md, marginBottom: spacing.md }}>
            <BaraqSectionHeader
              action={
                <AppButton
                  disabled={hidden.length > 0 || markAllReadMutation.isPending || notifications.every((item) => item.is_read)}
                  loading={markAllReadMutation.isPending}
                  onPress={() => void markAllRead()}
                  size="sm"
                  title={ui("تعليم الكل كمقروء")}
                  variant="ghost"
                />
              }
              showThread={false}
              title={ui("الإشعارات")}
            />
            {!inAppEnabled && <AppText color="text.muted" variant="bodySmall">{ui("الإشعارات داخل التطبيق متوقفة من التفضيلات.")}</AppText>}
            {(hidden.length > 0 || !inAppEnabled) && <AppButton variant="ghost" title={ui("تفضيلات الإشعارات")} onPress={() => navigation.navigate("NotificationPreferences")} />}
            <AppButton variant={unreadOnly ? "primary" : "secondary"} size="sm"
              title={unreadOnly ? ui("عرض الكل") : ui("غير المقروءة فقط")} onPress={() => { setPage(1); setUnreadOnly(!unreadOnly); }} />
            {notice ? <AppText color="semantic.error" variant="bodySmall">{notice}</AppText> : null}
          </View>
        }
        refreshControl={
          <RefreshControl
            onRefresh={() => void notificationsQuery.refetch()}
            refreshing={notificationsQuery.isRefetching}
          />
        }
        renderItem={({ item, index }) => {
          const visual = notificationVisual(item.category);

          return (
            <FadeInView delay={index * 60} fromY={12}>
              <AppCard
                onPress={() => void openNotification(item)}
                style={{ gap: spacing.sm, opacity: item.is_read ? 0.72 : 1 }}
                variant={item.is_read ? "default" : "elevated"}
              >
                <View style={{ flexDirection: getDirectionalRow(), gap: spacing.md }}>
                  <View>
                    <View
                      style={{
                        alignItems: "center",
                        backgroundColor: withOpacity(resolveColor(visual.color), 14),
                        borderRadius: radius.full,
                        height: 40,
                        justifyContent: "center",
                        width: 40,
                      }}
                    >
                      <AppIcon color={visual.color} name={visual.icon} size={20} />
                    </View>
                    {!item.is_read ? (
                      <View
                        style={{
                          backgroundColor: resolveColor("brand.blue"),
                          borderColor: resolveColor("surface.card"),
                          borderRadius: radius.full,
                          borderWidth: 2,
                          height: 12,
                          position: "absolute",
                          top: -2,
                          width: 12,
                          end: -2,
                        }}
                      />
                    ) : null}
                  </View>
                  <View style={{ flex: 1, gap: spacing.sm }}>
                    <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm, justifyContent: "space-between" }}>
                      <AppText style={{ flex: 1 }} variant="title" weight="bold">{item.title}</AppText>
                      {!item.is_read ? <AppBadge label={ui("جديد")} tone="blue" /> : null}
                    </View>
                    <AppText color="text.secondary" variant="bodySmall">{item.body}</AppText>
                    <AppText color="text.muted" variant="caption">
                      {new Date(item.created_at).toLocaleString(uiLocale())}
                    </AppText>
                  </View>
                </View>
              </AppCard>
            </FadeInView>
          );
        }}
      />
    </AppShell>
  );
};
