import React, { useState } from "react";
import { ScrollView, Share, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useSummaryQuery } from "../api/summariesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "SummaryDetails">;
export const SummaryDetailsScreen = ({ route }: Props) => { const query = useSummaryQuery(route.params.summaryId); const [notice, setNotice] = useState<string | null>(null); if (query.isLoading) return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل الملخص..." size="large" style={{ flex: 1 }} /></AppShell>; if (query.isError || !query.data) return <AppShell backgroundColor="surface.background"><AppErrorState description={query.error?.message ?? "تعذر تحميل الملخص."} onAction={() => void query.refetch()} title="تعذر تحميل الملخص" /></AppShell>; const summary = query.data; const text = summary.detailed_summary || summary.short_summary; const copy = async () => { await Clipboard.setStringAsync(text); setNotice("تم نسخ النص."); }; const share = async () => { await Share.share({ title: summary.title, message: text }); }; return <AppShell backgroundColor="surface.background"><ScrollView contentContainerStyle={{ gap: spacing.lg }}><AppText variant="h2" weight="bold">{summary.title}</AppText><View style={{ flexDirection: "row-reverse", gap: spacing.sm }}><AppButton onPress={() => void copy()} title="نسخ" variant="secondary" /><AppButton onPress={() => void share()} title="مشاركة" variant="ghost" /></View>{notice ? <AppText color="brand.primary" variant="caption">{notice}</AppText> : null}<AppCard style={{ gap: spacing.md }} variant="elevated"><AppText selectable variant="body">{text}</AppText></AppCard>{summary.key_points.length ? <AppCard style={{ gap: spacing.sm }} variant="default"><AppText variant="title" weight="bold">النقاط الأساسية</AppText>{summary.key_points.map((point, index) => <AppText key={`${index}-${point}`} color="text.secondary" variant="bodySmall">• {point}</AppText>)}</AppCard> : null}</ScrollView></AppShell>; };
