import React from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppBadge, AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useMySubscriptionQuery } from "../api/subscriptionsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "Subscription">;

type DisplayValue = number | string | null | undefined;

const limitLabels: Record<string, string> = {
  max_collections: "المجلدات",
  max_sources: "المصادر",
  max_file_size_mb: "أقصى حجم للملف (MB)",
  max_storage_mb: "مساحة التخزين (MB)",
  max_ai_requests_per_month: "طلبات الذكاء الاصطناعي الشهرية",
  max_khota_requests_per_month: "طلبات خُطى الشهرية",
  max_fahes_requests_per_month: "طلبات فاحص الشهرية",
  max_rasheed_requests_per_month: "طلبات رفيق الشهرية",
  max_kholasa_requests_per_month: "طلبات خلاصة الشهرية",
  max_sada_requests_per_month: "طلبات صدى الشهرية",
};

const statusLabels: Record<string, string> = {
  active: "نشطة",
  trialing: "تجريبية",
  canceled: "ملغاة",
  expired: "منتهية",
};

const displayValue = (value: DisplayValue) =>
  value === null || value === undefined ? "غير محدد" : String(value);

const bytesToMegabytes = (value: number) => `${(value / (1024 * 1024)).toFixed(1)} MB`;

export const SubscriptionScreen = (_: Props) => {
  const subscriptionQuery = useMySubscriptionQuery();
  const subscription = subscriptionQuery.data;

  if (subscriptionQuery.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppLoading label="جارٍ تحميل الخطة والاستخدام..." size="large" style={{ flex: 1 }} />
      </AppShell>
    );
  }

  if (subscriptionQuery.isError || !subscription) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={subscriptionQuery.error?.message ?? "تعذر تحميل بيانات الاشتراك."}
          onAction={() => void subscriptionQuery.refetch()}
          title="تعذر تحميل الاشتراك"
        />
      </AppShell>
    );
  }

  const usageRows = [
    {
      label: "طلبات الذكاء الاصطناعي",
      used: subscription.usage.ai_requests_used,
      remaining: subscription.remaining.max_ai_requests_per_month,
    },
    {
      label: "المصادر المرفوعة",
      used: subscription.usage.sources_uploaded,
      remaining: subscription.remaining.max_sources,
    },
    {
      label: "المساحة المستخدمة",
      used: bytesToMegabytes(subscription.usage.storage_used_bytes),
      remaining: subscription.remaining.max_storage_mb === null || subscription.remaining.max_storage_mb === undefined
        ? "غير محدد"
        : `${displayValue(subscription.remaining.max_storage_mb)} MB`,
    },
  ];

  const limitRows = Object.entries(subscription.limits)
    .filter(([key]) => key in limitLabels)
    .map(([key, value]) => ({ label: limitLabels[key], value }));

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <ScrollView
        contentContainerStyle={{ gap: spacing.lg }}
        refreshControl={
          <RefreshControl
            onRefresh={() => void subscriptionQuery.refetch()}
            refreshing={subscriptionQuery.isRefetching}
          />
        }
      >
        <AppCard style={{ gap: spacing.sm }} variant="elevated">
          <AppText variant="h2" weight="bold">الخطة والاستخدام</AppText>
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge label={subscription.plan.name} tone="purple" />
            <AppBadge
              label={statusLabels[subscription.subscription.status] ?? "قيد المراجعة"}
              tone={subscription.subscription.status === "active" ? "green" : "neutral"}
            />
          </View>
          <AppText color="text.secondary" variant="bodySmall">{subscription.plan.description}</AppText>
          {subscription.subscription.current_period_end ? (
            <AppText color="text.muted" variant="caption">
              تنتهي الفترة الحالية: {new Date(subscription.subscription.current_period_end).toLocaleDateString("ar")}
            </AppText>
          ) : null}
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <AppText variant="title" weight="bold">الاستخدام الحالي</AppText>
          {usageRows.map((row) => (
            <View key={row.label} style={{ gap: spacing.xs }}>
              <AppText variant="bodySmall">{row.label}</AppText>
              <AppText color="text.secondary" variant="caption">
                المستخدم: {displayValue(row.used)} · المتبقي: {displayValue(row.remaining)}
              </AppText>
            </View>
          ))}
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <AppText variant="title" weight="bold">حدود الخطة</AppText>
          {limitRows.map((row) => (
            <View key={row.label} style={{ gap: spacing.xs }}>
              <AppText variant="bodySmall">{row.label}</AppText>
              <AppText color="text.secondary" variant="caption">{displayValue(row.value)}</AppText>
            </View>
          ))}
        </AppCard>
      </ScrollView>
    </AppShell>
  );
};