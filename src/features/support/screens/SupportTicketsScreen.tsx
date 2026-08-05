import React from "react";
import { FlatList, RefreshControl, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppBadge, AppButton, AppCard, AppEmptyState, AppErrorState, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useSupportTicketsQuery } from "../api/supportQueries";

type Props = NativeStackScreenProps<AppStackParamList, "SupportTickets">;
export const SupportTicketsScreen = ({ navigation }: Props) => {
  const ticketsQuery = useSupportTicketsQuery({ page_size: 30 });
  const tickets = ticketsQuery.data?.results ?? [];
  if (ticketsQuery.isLoading) return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل تذاكر الدعم..." size="large" style={{ flex: 1 }} /></AppShell>;
  if (ticketsQuery.isError) return <AppShell backgroundColor="surface.background"><AppErrorState description={ticketsQuery.error.message} onAction={() => void ticketsQuery.refetch()} title="تعذر تحميل الدعم" /></AppShell>;
  return <AppShell backgroundColor="surface.background" padding={false}><FlatList data={tickets} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, flexGrow: 1 }} refreshControl={<RefreshControl refreshing={ticketsQuery.isRefetching} onRefresh={() => void ticketsQuery.refetch()} />} ListHeaderComponent={<View style={{ gap: spacing.md, marginBottom: spacing.md }}><AppText variant="h2" weight="bold">الدعم الفني</AppText><AppButton fullWidth onPress={() => navigation.navigate("SupportTicketCreate")} title="إنشاء تذكرة" /></View>} ListEmptyComponent={<AppEmptyState actionLabel="إنشاء تذكرة" description="أرسل لنا تفاصيل المشكلة أو الاستفسار، وسنرد داخل التذكرة." onAction={() => navigation.navigate("SupportTicketCreate")} title="لا توجد تذاكر" />} renderItem={({ item }) => <AppCard onPress={() => navigation.navigate("SupportTicketDetails", { ticketId: item.id })} style={{ gap: spacing.sm }} variant="elevated"><View style={{ flexDirection: "row-reverse", justifyContent: "space-between", gap: spacing.sm }}><AppText style={{ flex: 1 }} variant="title" weight="bold">{item.subject}</AppText><AppBadge label={item.status} tone={item.status === "closed" ? "neutral" : "blue"} /></View><AppText color="text.secondary" variant="bodySmall">{item.category} · {item.message_count} رسائل</AppText><AppText color="text.muted" variant="caption">آخر تحديث: {new Date(item.updated_at).toLocaleString("ar")}</AppText></AppCard>} /></AppShell>;
};
