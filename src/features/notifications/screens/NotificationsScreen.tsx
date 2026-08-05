import React, { useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import {
  AppBadge,
  AppButton,
  AppCard,
  AppEmptyState,
  AppErrorState,
  AppLoading,
  AppText,
} from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { normalizeApiError } from "../../../services/api/errorNormalizer";
import { spacing } from "../../../theme";
import { openAIResultReference } from "../../aiJobs/utils/aiJobRouter";
import {
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from "../api/notificationsQueries";
import type { AppNotification } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "Notifications">;

type ResultReference = {
  result_type: string | undefined;
  result_id: string | number | undefined;
};

const readResultReference = (notification: AppNotification): ResultReference => ({
  result_type: typeof notification.data.result_type === "string" ? notification.data.result_type : undefined,
  result_id:
    typeof notification.data.result_id === "string" || typeof notification.data.result_id === "number"
      ? notification.data.result_id
      : undefined,
});

export const NotificationsScreen = ({ navigation }: Props) => {
  const notificationsQuery = useNotificationsQuery({ page_size: 30 });
  const markReadMutation = useMarkNotificationReadMutation();
  const markAllReadMutation = useMarkAllNotificationsReadMutation();
  const [notice, setNotice] = useState<string | null>(null);
  const notifications = notificationsQuery.data?.results ?? [];

  const openNotification = async (notification: AppNotification) => {
    setNotice(null);

    try {
      if (!notification.is_read) {
        await markReadMutation.mutateAsync(notification.id);
      }

      const reference = readResultReference(notification);
      if (!reference.result_type && reference.result_id === undefined) {
        return;
      }

      const outcome = openAIResultReference(navigation, reference);
      if (!outcome.opened) {
        setNotice(outcome.message);
      }
    } catch (error) {
      setNotice(normalizeApiError(error).message);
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
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جارٍ تحميل الإشعارات..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (notificationsQuery.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={notificationsQuery.error.message}
          onAction={() => void notificationsQuery.refetch()}
          title="تعذر تحميل الإشعارات"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" padding={false}>
      <FlatList
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        data={notifications}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <AppEmptyState
            description="ستظهر هنا الإشعارات المتعلقة بخططك ونتائجك وحسابك."
            title="لا توجد إشعارات"
          />
        }
        ListHeaderComponent={
          <View style={{ gap: spacing.md, marginBottom: spacing.md }}>
            <AppText variant="h2" weight="bold">الإشعارات</AppText>
            <AppButton
              disabled={markAllReadMutation.isPending || notifications.every((item) => item.is_read)}
              loading={markAllReadMutation.isPending}
              onPress={() => void markAllRead()}
              title="تعليم الكل كمقروء"
              variant="secondary"
            />
            {notice ? <AppText color="semantic.error" variant="bodySmall">{notice}</AppText> : null}
          </View>
        }
        refreshControl={
          <RefreshControl
            onRefresh={() => void notificationsQuery.refetch()}
            refreshing={notificationsQuery.isRefetching}
          />
        }
        renderItem={({ item }) => (
          <AppCard
            onPress={() => void openNotification(item)}
            style={{ gap: spacing.sm, opacity: item.is_read ? 0.72 : 1 }}
            variant={item.is_read ? "default" : "elevated"}
          >
            <View style={{ flexDirection: "row-reverse", justifyContent: "space-between", gap: spacing.sm }}>
              <AppText style={{ flex: 1 }} variant="title" weight="bold">{item.title}</AppText>
              {!item.is_read ? <AppBadge label="جديد" tone="blue" /> : null}
            </View>
            <AppText color="text.secondary" variant="bodySmall">{item.body}</AppText>
            <AppText color="text.muted" variant="caption">
              {new Date(item.created_at).toLocaleString("ar")}
            </AppText>
          </AppCard>
        )}
      />
    </AppShell>
  );
};