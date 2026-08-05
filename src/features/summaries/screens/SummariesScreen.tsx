import React from "react";
import { FlatList, RefreshControl } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppCard, AppEmptyState, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useSummariesQuery } from "../api/summariesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "Summaries">;
export const SummariesScreen = ({ navigation }: Props) => { const query = useSummariesQuery(); if (query.isLoading) return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل الملخصات..." size="large" style={{ flex: 1 }} /></AppShell>; if (query.isError) return <AppShell backgroundColor="surface.background"><AppErrorState description={query.error.message} onAction={() => void query.refetch()} title="تعذر تحميل الملخصات" /></AppShell>; return <AppShell backgroundColor="surface.background" padding={false}><FlatList data={query.data?.results ?? []} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }} refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />} ListEmptyComponent={<AppEmptyState description="أنشئ ملخصًا من مصدر مدعوم ليظهر هنا." title="لا توجد ملخصات" />} ListHeaderComponent={<AppText variant="h2" weight="bold" style={{ marginBottom: spacing.md }}>خلاصة</AppText>} renderItem={({ item }) => <AppCard onPress={() => navigation.navigate("SummaryDetails", { summaryId: item.id })} style={{ gap: spacing.sm }} variant="elevated"><AppText variant="title" weight="bold">{item.title}</AppText><AppText color="text.secondary" numberOfLines={3} variant="bodySmall">{item.short_summary}</AppText><AppText color="text.muted" variant="caption">{new Date(item.created_at).toLocaleDateString("ar")}</AppText></AppCard>} /></AppShell>; };
