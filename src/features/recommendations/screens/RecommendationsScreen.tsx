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
import { useMarkRecommendationReadMutation, useRecommendationsQuery } from "../api/recommendationsQueries";
import type { Recommendation } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "Recommendations">;

const RecommendationStatusBadge = ({ recommendation }: { recommendation: Recommendation }) =>
  recommendation.overall_score === null ? (
    <AppBadge
      icon={<AppIcon color="brand.gold" name="time-outline" size={12} />}
      label="قيد المعالجة"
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
          backgroundColor: withOpacity(colors.characters.rasheed, 14),
          borderRadius: 999,
          height: 40,
          justifyContent: "center",
          width: 40,
        }}
      >
        <AppIcon color="characters.rasheed" name="sparkles" size={20} />
      </View>
      <View style={{ flex: 1 }}>
        <BaraqSectionHeader description="توصيات رشيد بناءً على أدائك الدراسي." showThread={false} title="رشيد" />
      </View>
    </View>
  );
};

const RecommendationsSkeletonList = () => (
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

export const RecommendationsScreen = ({ navigation }: Props) => {
  const query = useRecommendationsQuery();
  const markRead = useMarkRecommendationReadMutation();

  if (query.isLoading) {
    return (
      <AppShell backgroundColor="surface.background" padding={false}>
        <RecommendationsSkeletonList />
      </AppShell>
    );
  }

  if (query.isError) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={query.error.message}
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title="تعذر تحميل التوصيات"
        />
      </AppShell>
    );
  }

  return (
    <AppShell backgroundColor="surface.background" padding={false}>
      <FlatList
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }}
        data={query.data?.results ?? []}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={
          <AppEmptyState
            description="ستظهر التوصيات التي يقترحها رشيد هنا."
            imageSource={assets.empty.noResults}
            title="لا توجد توصيات"
          />
        }
        ListHeaderComponent={<ListHeader />}
        refreshControl={<RefreshControl onRefresh={() => void query.refetch()} refreshing={query.isRefetching} />}
        renderItem={({ item, index }) => (
          <AnimatedCard
            delay={index * 60}
            onPress={() => {
              if (!item.is_read) void markRead.mutate(item.id);
              navigateTo(navigation, "RecommendationDetails", { recommendationId: item.id });
            }}
            style={{ gap: spacing.sm }}
            variant={item.is_read ? "default" : "elevated"}
          >
            <View
              style={{
                alignItems: "flex-start",
                flexDirection: getDirectionalRow(),
                gap: spacing.sm,
                justifyContent: "space-between",
              }}
            >
              <View style={{ flex: 1, flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
                <AppIcon color="characters.rasheed" name="sparkles-outline" size={15} />
                <AppText style={{ flex: 1 }} variant="title" weight="bold">
                  {item.title}
                </AppText>
              </View>
              <View style={{ alignItems: "flex-end", gap: spacing.xs }}>
                {!item.is_read ? <AppBadge label="جديد" tone="blue" /> : null}
                <RecommendationStatusBadge recommendation={item} />
              </View>
            </View>
            <AppText color="text.secondary" numberOfLines={3} variant="bodySmall">
              {item.summary}
            </AppText>
            <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
              <AppIcon color="text.muted" name={item.subject ? "school-outline" : "calendar-outline"} size={13} />
              <AppText color="text.muted" variant="caption">
                {new Date(item.created_at).toLocaleDateString("ar")}
              </AppText>
            </View>
          </AnimatedCard>
        )}
      />
    </AppShell>
  );
};
