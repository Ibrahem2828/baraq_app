import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { useNetInfo } from "@react-native-community/netinfo";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppLoading, AppText } from "../../../components/ui";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useAIJobQuery, useCancelAIJobMutation, useRefreshAIJobMutation } from "../api/aiJobsQueries";
import { AIJobErrorState, AIJobFeedback, AIJobProgressIndicator, AIJobStatusCard } from "../components";
import { reconcileTrackedAIJob } from "../storage/activeAIJobsStorage";
import { isActiveAIJobStatus } from "../types";
import { openAIJobResult } from "../utils/aiJobRouter";

type Props = NativeStackScreenProps<AppStackParamList, "AIJobProgress">;
const safeResultText = (value: Record<string, unknown>): string => { try { const text = JSON.stringify(value, null, 2); return text.length > 6_000 ? `${text.slice(0, 6_000)}…` : text; } catch { return "تعذر عرض بيانات النتيجة."; } };

export const AIJobProgressScreen = ({ navigation, route }: Props) => {
  const { jobId, label } = route.params;
  const jobQuery = useAIJobQuery(jobId);
  const cancelMutation = useCancelAIJobMutation();
  const refreshMutation = useRefreshAIJobMutation();
  const netInfo = useNetInfo();
  const [notice, setNotice] = useState<string | null>(null);
  const job = jobQuery.data;
  const isOffline = netInfo.isConnected === false || netInfo.isInternetReachable === false;
  useEffect(() => { if (job) void reconcileTrackedAIJob(job); }, [job]);
  const resultText = useMemo(() => job?.result_payload && Object.keys(job.result_payload).length ? safeResultText(job.result_payload) : null, [job?.result_payload]);
  if (jobQuery.isLoading && !job) return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل حالة المهمة..." size="large" style={{ flex: 1 }} /></AppShell>;
  if (jobQuery.isError || !job) return <AppShell backgroundColor="surface.background"><View style={{ flex: 1, justifyContent: "center", gap: spacing.md }}><AppText align="center" color="semantic.error" variant="title">تعذر تحميل المهمة</AppText><AppText align="center" color="text.secondary" variant="bodySmall">{jobQuery.error?.message ?? "لم تعد المهمة متاحة."}</AppText><AppButton fullWidth onPress={() => void jobQuery.refetch()} title="إعادة المحاولة" /></View></AppShell>;
  const active = isActiveAIJobStatus(job.status);
  const refresh = async () => { setNotice(null); try { await refreshMutation.mutateAsync(job.public_id); } catch (error) { setNotice(error instanceof Error ? error.message : "تعذر تحديث حالة المهمة."); } };
  const cancel = async () => { setNotice(null); try { await cancelMutation.mutateAsync(job.public_id); } catch (error) { setNotice(error instanceof Error ? error.message : "تعذر إلغاء المهمة."); } };
  const openResult = () => { const outcome = openAIJobResult(navigation, job); if (!outcome.opened) setNotice(outcome.message); };
  return <AppShell backgroundColor="surface.background" scroll><ScrollView contentContainerStyle={{ gap: spacing.lg }}>
    {isOffline ? <AppCard variant="muted"><AppText color="text.secondary" variant="bodySmall">أنت غير متصل. ستتوقف متابعة المهمة مؤقتًا حتى تعود الشبكة.</AppText></AppCard> : null}
    <AIJobStatusCard job={job} label={label} />
    <AppCard style={{ gap: spacing.md }} variant="default"><AIJobProgressIndicator status={job.status} />{active ? <AppText color="text.muted" variant="caption">يتم التحديث تلقائيًا ما دام التطبيق في الواجهة.</AppText> : null}</AppCard>
    {job.status === "failed" ? <AIJobErrorState job={job} onRetry={() => navigation.goBack()} /> : null}
    {job.status === "completed" && resultText ? <AppCard style={{ gap: spacing.sm }} variant="default"><AppText variant="title" weight="bold">النتيجة</AppText><AppText color="text.secondary" variant="bodySmall">{resultText}</AppText></AppCard> : null}
    {job.status === "completed" ? <AIJobFeedback publicId={job.public_id} /> : null}
    {notice ? <AppText color="semantic.error" variant="bodySmall">{notice}</AppText> : null}
    {active ? <View style={{ gap: spacing.sm }}><AppButton fullWidth loading={refreshMutation.isPending} onPress={() => void refresh()} title="تحديث حالة المهمة" variant="secondary" /><AppButton fullWidth loading={cancelMutation.isPending} onPress={() => void cancel()} title="إلغاء المهمة" variant="ghost" /></View> : null}
    {job.status === "completed" && job.result_id ? <AppButton fullWidth onPress={openResult} title="فتح النتيجة" /> : null}
    <AppButton fullWidth onPress={() => navigation.goBack()} title="العودة" variant="ghost" />
  </ScrollView></AppShell>;
};
