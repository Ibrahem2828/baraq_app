import React from "react";
import { FlatList, RefreshControl } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppCard, AppEmptyState, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useTranscriptionsQuery } from "../api/transcriptionsQueries";

type Props = NativeStackScreenProps<AppStackParamList, "Transcriptions">;
export const TranscriptionsScreen = ({ navigation }: Props) => { const query = useTranscriptionsQuery(); if (query.isLoading) return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل التفريغات..." size="large" style={{ flex: 1 }} /></AppShell>; if (query.isError) return <AppShell backgroundColor="surface.background"><AppErrorState description={query.error.message} onAction={() => void query.refetch()} title="تعذر تحميل التفريغات" /></AppShell>; return <AppShell backgroundColor="surface.background" padding={false}><FlatList data={query.data?.results ?? []} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }} refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />} ListEmptyComponent={<AppEmptyState description="أنشئ تفريغًا من مصدر صوتي مدعوم ليظهر هنا." title="لا توجد تفريغات" />} ListHeaderComponent={<AppText variant="h2" weight="bold" style={{ marginBottom: spacing.md }}>صدى</AppText>} renderItem={({ item }) => <AppCard onPress={() => navigation.navigate("TranscriptionDetails", { transcriptionId: item.id })} style={{ gap: spacing.sm }} variant="elevated"><AppText variant="title" weight="bold">{item.title}</AppText><AppText color="text.secondary" numberOfLines={2} variant="bodySmall">{item.cleaned_transcript || item.full_transcript}</AppText><AppText color="text.muted" variant="caption">{item.duration_seconds ? `${Math.round(item.duration_seconds)} ثانية` : ""} · {new Date(item.created_at).toLocaleDateString("ar")}</AppText></AppCard>} /></AppShell>; };
