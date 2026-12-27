import { ui , uiFormat } from "../../../config/language";
import React, { useEffect } from "react";
import { ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppBadge,
  AppCard,
  AppErrorState,
  AppIcon,
  type AppIconName,
  AppProgressBar,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader, BaraqSkeleton } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useMarkRecommendationReadMutation, useRecommendationQuery } from "../api/recommendationsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "RecommendationDetails">;

const TextList = ({
  items,
  iconName,
  iconColor,
}: {
  items: string[];
  iconName: AppIconName;
  iconColor: string;
}) => (
  <View style={{ gap: spacing.sm }}>
    {items.map((item, index) => (
      <View
        key={`${index}-${item}`}
        style={{ alignItems: "flex-start", flexDirection: getDirectionalRow(), gap: spacing.xs }}
      >
        <AppIcon color={iconColor} name={iconName} size={14} style={{ marginTop: 2 }} />
        <AppText color="text.secondary" style={{ flex: 1 }} variant="bodySmall">
          {item}
        </AppText>
      </View>
    ))}
  </View>
);

export const RecommendationDetailsScreen = ({ route }: Props) => {
  const query = useRecommendationQuery(route.params.recommendationId);
  const markRead = useMarkRecommendationReadMutation();

  useEffect(() => {
    if (query.data && !query.data.is_read) void markRead.mutate(query.data.id);
  }, [markRead, query.data]);

  if (query.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <View style={{ gap: spacing.lg }}>
          <BaraqSkeleton height={28} width="70%" />
          <BaraqSkeleton height={80} />
          <View style={{ gap: spacing.sm }}>
            <BaraqSkeleton height={14} />
            <BaraqSkeleton height={14} width="85%" />
          </View>
        </View>
      </AppShell>
    );
  }

  if (query.isError || !query.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description={query.error?.message ?? ui("تعذر تحميل التوصية.")}
          imageSource={assets.empty.apiError}
          onAction={() => void query.refetch()}
          title={ui("تعذر تحميل التوصية")}
        />
      </AppShell>
    );
  }

  const item = query.data;
  const isReady = item.overall_score !== null;

  return (
    <AppShell backgroundColor="surface.background">
      <ScrollView contentContainerStyle={{ gap: spacing.lg }}>
        <View style={{ gap: spacing.sm }}>
          <View
            style={{
              alignItems: "center",
              flexDirection: getDirectionalRow(),
              gap: spacing.sm,
              justifyContent: "space-between",
            }}
          >
            <View style={{ flex: 1, flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
              <AppIcon color="brand.gold" name="sparkles" size={18} />
              <AppText style={{ flex: 1 }} variant="h2" weight="bold">
                {item.title}
              </AppText>
            </View>
            <AppBadge
              icon={
                <AppIcon
                  color={isReady ? "semantic.success" : "brand.gold"}
                  name={isReady ? "checkmark-circle" : "time-outline"}
                  size={12}
                />
              }
              label={isReady ? ui("جاهز") : ui("قيد المعالجة")}
              tone={isReady ? "green" : "gold"}
            />
          </View>

          {item.subject ? (
            <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
              <AppIcon color="text.muted" name="school-outline" size={14} />
              <AppText color="text.muted" variant="caption">{ui("توصية مرتبطة بأداء إحدى موادك الدراسية")}</AppText>
            </View>
          ) : null}
        </View>

        <AppCard style={{ gap: spacing.md }} variant="elevated">
          {isReady ? (
            <AppProgressBar
              label={uiFormat("التقييم العام · {0}%", item.overall_score)}
              progress={(item.overall_score ?? 0) / 100}
              tone="gold"
            />
          ) : null}
          <AppText variant="body">{item.summary}</AppText>
          {item.next_best_action ? (
            <View style={{ alignItems: "flex-start", flexDirection: getDirectionalRow(), gap: spacing.xs }}>
              <AppIcon color="brand.primary" name="flash-outline" size={16} style={{ marginTop: 2 }} />
              <AppText color="brand.primary" style={{ flex: 1 }} variant="bodySmall" weight="semiBold">{ui("الخطوة التالية:")}{" "}{item.next_best_action}
              </AppText>
            </View>
          ) : null}
        </AppCard>

        {item.strengths.length ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <BaraqSectionHeader showThread={false} title={ui("نقاط القوة")} />
            <TextList iconColor="semantic.success" iconName="checkmark-circle-outline" items={item.strengths} />
          </AppCard>
        ) : null}

        {item.weaknesses.length ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <BaraqSectionHeader showThread={false} title={ui("ما يحتاج إلى تحسين")} />
            <TextList iconColor="semantic.error" iconName="alert-circle-outline" items={item.weaknesses} />
          </AppCard>
        ) : null}

        {item.recommendations.length ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <BaraqSectionHeader showThread={false} title={ui("التوصيات")} />
            <TextList iconColor="brand.gold" iconName="bulb-outline" items={item.recommendations} />
          </AppCard>
        ) : null}
      </ScrollView>
    </AppShell>
  );
};
