import React from "react";
import { FlatList, RefreshControl, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AnimatedCard } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppEmptyState, AppErrorState, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader, BaraqSkeleton } from "../../../design/components";
import { useAppTheme } from "../../../hooks/useAppTheme";
import type { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { spacing, withOpacity } from "../../../theme";
import { useSummariesQuery } from "../api/summariesQueries";
import { plain, positive } from "../../conversation/content";
import type { Summary } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "Summaries">;

const SummaryStatusBadge = ({ summary }: { summary: Summary }) =>
  !plain(summary.short_summary) && !plain(summary.detailed_summary) ? (
    <AppBadge
      icon={<AppIcon color="brand.gold" name="time-outline" size={12} />}
      label="بدون نص"
      tone="gold"
    />
  ) : (
    <AppBadge
      icon={<AppIcon color="semantic.success" name="checkmark-circle" size={12} />}
      label="جاهز"
      tone="green"
    />
  );

const ListHeader = () => {
  const { colors } = useAppTheme();
  return (
    <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.sm, marginBottom: spacing.md }}>
      <View
        style={{
          alignItems: "center",
          backgroundColor: withOpacity(colors.characters.kholasa, 14),
          borderRadius: 999,
          height: 40,
          justifyContent: "center",
          width: 40,
        }}
      >
        <AppIcon color="characters.kholasa" name="document-text" size={20} />
      </View>
      <View style={{ flex: 1 }}>
        <BaraqSectionHeader description="ملخصات ذكية لمصادرك الدراسية." showThread={false} title="خلاصة" />
      </View>
    </View>
  );
};

const SummariesSkeletonList = () => (
  <View style={{ gap: spacing.md, padding: spacing.lg }}>
    <ListHeader />
    {[0, 1, 2].map((index) => (
      <View key={index} style={{ gap: spacing.sm }}>
        <BaraqSkeleton height={18} width="60%" />
        <BaraqSkeleton height={14} />
        <BaraqSkeleton height={14} width="80%" />
      </View>
    ))}
  </View>
);

export const SummariesScreen = ({ navigation }: Props) => {
  const query = useSummariesQuery();

  if (query.isLoading) {
    return (
      <AppShell backgroundColor="surface.background" padding={false}>
        <SummariesSkeletonList />
      </AppShell>
    );
  }

  if (query.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description="تعذّر تحميل الملخّصات."
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title="تعذر تحميل الملخصات"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" padding={false}>
      <FlatList
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        data={Array.isArray(query.data?.results) ? query.data.results.filter(item => !!positive(item?.id)) : []}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <AppEmptyState
            description="أنشئ ملخصًا من مصدر مدعوم ليظهر هنا."
            imageSource={assets.empty.noResults}
            title="لا توجد ملخصات"
          />
        }
        ListHeaderComponent={<ListHeader />}
        refreshControl={<RefreshControl onRefresh={() => void query.refetch()} refreshing={query.isRefetching} />}
        renderItem={({ item, index }) => (
          <AnimatedCard
            delay={index * 60}
            onPress={() => navigateTo(navigation, "SummaryDetails", { summaryId: item.id })}
            style={{ gap: spacing.sm }}
            variant="elevated"
          >
            <View
              style={{
                alignItems: "flex-start",
                flexDirection: getDirectionalRow(),
                gap: spacing.sm,
                justifyContent: "space-between",
              }}
            >
              <AppText style={{ flex: 1 }} variant="title" weight="bold">
                {plain(item.title, 255)}
              </AppText>
              <SummaryStatusBadge summary={item} />
            </View>
            <AppText color="text.secondary" numberOfLines={3} variant="bodySmall">
              {plain(item.short_summary, 1000)}
            </AppText>
            <View
              style={{
                alignItems: "center",
                flexDirection: getDirectionalRow(),
                gap: spacing.sm,
                justifyContent: "space-between",
              }}
            >
              <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
                <AppIcon
                  color="text.muted"
                  name={item.source ? "link-outline" : "document-outline"}
                  size={13}
                />
                <AppText color="text.muted" variant="caption">
                  {new Date(plain(item.created_at, 60)).toLocaleDateString("ar")}
                </AppText>
              </View>
              {Array.isArray(item.key_points) && item.key_points.length ? (
                <AppText color="text.muted" variant="caption">
                  {item.key_points.length} نقاط أساسية
                </AppText>
              ) : null}
            </View>
          </AnimatedCard>
        )}
      />
    </AppShell>
  );
};
