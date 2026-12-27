import { ui, uiLocale } from "../../../config/language";
import { CompanionHeading } from "../../characters/components/CompanionRail";
import React from "react";
import { FlatList, RefreshControl, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AnimatedCard } from "../../../components/animated";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppEmptyState, AppErrorState, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSkeleton } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { navigateTo } from "../../../navigation/guardedNavigation";
import { spacing } from "../../../theme";
import { useSummariesQuery } from "../api/summariesQueries";
import { plain, positive } from "../../conversation/content";
import type { Summary } from "../types";

type Props = NativeStackScreenProps<AppStackParamList, "Summaries">;

const SummaryStatusBadge = ({ summary }: { summary: Summary }) =>
  !plain(summary.short_summary) && !plain(summary.detailed_summary) ? (
    <AppBadge
      icon={<AppIcon color="brand.gold" name="time-outline" size={12} />}
      label={ui("بدون نص")}
      tone="gold"
    />
  ) : (
    <AppBadge
      icon={<AppIcon color="semantic.success" name="checkmark-circle" size={12} />}
      label={ui("جاهز")}
      tone="green"
    />
  );

const ListHeader = () => <CompanionHeading character="kholasa" title={ui("ملخصات خُلاصة")} />;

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
          description={ui("تعذّر تحميل الملخّصات.")}
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title={ui("تعذر تحميل الملخصات")}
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
            description={ui("أنشئ ملخصًا من مصدر مدعوم ليظهر هنا.")}
            imageSource={assets.empty.noResults}
            title={ui("لا توجد ملخصات")}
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
                  {new Date(plain(item.created_at, 60)).toLocaleDateString(uiLocale())}
                </AppText>
              </View>
              {Array.isArray(item.key_points) && item.key_points.length ? (
                <AppText color="text.muted" variant="caption">
                  {item.key_points.length}{" "}{ui("نقاط أساسية")}</AppText>
              ) : null}
            </View>
          </AnimatedCard>
        )}
      />
    </AppShell>
  );
};
