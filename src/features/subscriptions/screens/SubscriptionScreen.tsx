import React from "react";
import { RefreshControl, ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { BaraqSectionHeader } from "../../../design/components";
import {
  AppBadge,
  AppCard,
  AppErrorState,
  AppIcon,
  AppLoading,
  AppProgressBar,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { isCharacterAvailable } from "../../../config/featureFlags";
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
  max_rasheed_requests_per_month: "طلبات رشيد الشهرية",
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

  const displayStatus =
    !subscription.has_entitlement &&
    (subscription.subscription.status === "active" || subscription.subscription.status === "trialing")
      ? "expired"
      : subscription.subscription.status;

  const storageUsedMb = subscription.usage.storage_used_bytes / (1024 * 1024);
  const limitOf = (key: string) => {
    const value = subscription.limits[key];
    return typeof value === "number" ? value : null;
  };

  const usageRows = [
    {
      label: "طلبات الذكاء الاصطناعي",
      used: subscription.usage.ai_requests_used,
      remaining: subscription.remaining.max_ai_requests_per_month,
      usedValue: subscription.usage.ai_requests_used,
      limitValue: limitOf("max_ai_requests_per_month"),
      tone: "purple" as const,
    },
    {
      label: "المصادر المرفوعة",
      used: subscription.usage.sources_uploaded,
      remaining: subscription.remaining.max_sources,
      usedValue: subscription.usage.sources_uploaded,
      limitValue: limitOf("max_sources"),
      tone: "blue" as const,
    },
    {
      label: "المساحة المستخدمة",
      used: bytesToMegabytes(subscription.usage.storage_used_bytes),
      remaining: subscription.remaining.max_storage_mb === null || subscription.remaining.max_storage_mb === undefined
        ? "غير محدد"
        : `${displayValue(subscription.remaining.max_storage_mb)} MB`,
      usedValue: storageUsedMb,
      limitValue: limitOf("max_storage_mb"),
      tone: "gold" as const,
    },
  ];

  const limitRows = Object.entries(subscription.limits)
    .filter(([key]) => {
      if (!(key in limitLabels)) return false;
      if (key.includes("kholasa")) return isCharacterAvailable("kholasa");
      if (key.includes("sada")) return isCharacterAvailable("sada");
      return true;
    })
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
          <View
            style={{
              flexDirection: getDirectionalRow(),
              alignItems: "center",
              gap: spacing.sm,
            }}
          >
            <AppIcon color="brand.gold" name="ribbon" size={22} />
            <AppText variant="h2" weight="bold">الخطة والاستخدام</AppText>
          </View>
          <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
            <AppBadge
              icon={<AppIcon color="brand.purple" name="star" size={13} />}
              label={subscription.plan.name}
              tone="purple"
            />
            <AppBadge
              icon={
                <AppIcon
                  color={subscription.has_entitlement ? "semantic.success" : "text.secondary"}
                  name={subscription.has_entitlement ? "checkmark-circle" : "time"}
                  size={13}
                />
              }
              label={statusLabels[displayStatus] ?? "قيد المراجعة"}
              tone={subscription.has_entitlement ? "green" : "neutral"}
            />
          </View>
          <AppText color="text.secondary" variant="bodySmall">{subscription.plan.description}</AppText>
          {subscription.subscription.current_period_end ? (
            <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
              <AppIcon color="text.muted" name="calendar-outline" size={14} />
              <AppText color="text.muted" variant="caption">
                تنتهي الفترة الحالية: {new Date(subscription.subscription.current_period_end).toLocaleDateString("ar")}
              </AppText>
            </View>
          ) : null}
        </AppCard>

        <AppCard style={{ gap: spacing.lg }} variant="default">
          <BaraqSectionHeader showThread={false} title="الاستخدام الحالي" />
          {usageRows.map((row) =>
            row.limitValue !== null ? (
              <AppProgressBar
                key={row.label}
                label={`${row.label} · ${displayValue(row.used)} / ${row.limitValue}`}
                progress={row.limitValue > 0 ? row.usedValue / row.limitValue : 0}
                tone={row.tone}
              />
            ) : (
              <View key={row.label} style={{ gap: spacing.xs }}>
                <AppText variant="bodySmall">{row.label}</AppText>
                <AppText color="text.secondary" variant="caption">
                  المستخدم: {displayValue(row.used)} · المتبقي: {displayValue(row.remaining)}
                </AppText>
              </View>
            ),
          )}
        </AppCard>

        <AppCard style={{ gap: spacing.md }} variant="default">
          <BaraqSectionHeader showThread={false} title="حدود الخطة" />
          {limitRows.map((row) => (
            <View
              key={row.label}
              style={{
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <AppText variant="bodySmall">{row.label}</AppText>
              <AppText color="text.secondary" variant="caption">{displayValue(row.value)}</AppText>
            </View>
          ))}
        </AppCard>
      </ScrollView>
    </AppShell>
  );
};
