import React, { useEffect } from "react";
import { ScrollView, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useMarkRecommendationReadMutation, useRecommendationQuery } from "../api/recommendationsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "RecommendationDetails">;
const TextList = ({ items }: { items: string[] }) => <View style={{ gap: spacing.xs }}>{items.map((item, index) => <AppText key={`${index}-${item}`} color="text.secondary" variant="bodySmall">• {item}</AppText>)}</View>;
export const RecommendationDetailsScreen = ({ route }: Props) => {
  const query = useRecommendationQuery(route.params.recommendationId);
  const markRead = useMarkRecommendationReadMutation();
  useEffect(() => { if (query.data && !query.data.is_read) void markRead.mutate(query.data.id); }, [markRead, query.data]);
  if (query.isLoading) return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل التوصية..." size="large" style={{ flex: 1 }} /></AppShell>;
  if (query.isError || !query.data) return <AppShell backgroundColor="surface.background"><AppErrorState description={query.error?.message ?? "تعذر تحميل التوصية."} onAction={() => void query.refetch()} title="تعذر تحميل التوصية" /></AppShell>;
  const item = query.data;
  return <AppShell backgroundColor="surface.background"><ScrollView contentContainerStyle={{ gap: spacing.lg }}><AppText variant="h2" weight="bold">{item.title}</AppText><AppCard style={{ gap: spacing.sm }} variant="elevated"><AppText variant="body">{item.summary}</AppText>{item.next_best_action ? <AppText color="brand.primary" variant="bodySmall" weight="semiBold">الخطوة التالية: {item.next_best_action}</AppText> : null}</AppCard>{item.strengths.length ? <AppCard style={{ gap: spacing.sm }} variant="default"><AppText variant="title" weight="bold">نقاط القوة</AppText><TextList items={item.strengths} /></AppCard> : null}{item.weaknesses.length ? <AppCard style={{ gap: spacing.sm }} variant="default"><AppText variant="title" weight="bold">ما يحتاج إلى تحسين</AppText><TextList items={item.weaknesses} /></AppCard> : null}{item.recommendations.length ? <AppCard style={{ gap: spacing.sm }} variant="default"><AppText variant="title" weight="bold">التوصيات</AppText><TextList items={item.recommendations} /></AppCard> : null}</ScrollView></AppShell>;
};
