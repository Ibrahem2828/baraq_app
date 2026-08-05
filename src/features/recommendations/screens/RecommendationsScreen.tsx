import React from "react";
import { FlatList, RefreshControl, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppCard, AppEmptyState, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useMarkRecommendationReadMutation, useRecommendationsQuery } from "../api/recommendationsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "Recommendations">;
export const RecommendationsScreen = ({ navigation }: Props) => {
  const query = useRecommendationsQuery();
  const markRead = useMarkRecommendationReadMutation();
  if (query.isLoading) return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل التوصيات..." size="large" style={{ flex: 1 }} /></AppShell>;
  if (query.isError) return <AppShell backgroundColor="surface.background"><AppErrorState description={query.error.message} onAction={() => void query.refetch()} title="تعذر تحميل التوصيات" /></AppShell>;
  return <AppShell backgroundColor="surface.background" padding={false}><FlatList data={query.data?.results ?? []} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }} refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />} ListHeaderComponent={<AppText variant="h2" weight="bold" style={{ marginBottom: spacing.md }}>رفيق</AppText>} ListEmptyComponent={<AppEmptyState description="ستظهر التوصيات الصادرة من رفيق هنا." title="لا توجد توصيات" />} renderItem={({ item }) => <AppCard onPress={() => { if (!item.is_read) void markRead.mutate(item.id); navigation.navigate("RecommendationDetails", { recommendationId: item.id }); }} style={{ gap: spacing.sm }} variant={item.is_read ? "default" : "elevated"}><View style={{ flexDirection: "row-reverse", justifyContent: "space-between", gap: spacing.sm }}><AppText style={{ flex: 1 }} variant="title" weight="bold">{item.title}</AppText>{!item.is_read ? <AppBadge label="جديد" tone="blue" /> : null}</View><AppText color="text.secondary" numberOfLines={3} variant="bodySmall">{item.summary}</AppText><AppText color="text.muted" variant="caption">{new Date(item.created_at).toLocaleDateString("ar")}</AppText></AppCard>} /></AppShell>;
};
