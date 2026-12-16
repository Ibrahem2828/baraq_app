import React, { useEffect, useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { useNetInfo } from "@react-native-community/netinfo";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { AppShell } from "../../../components/layout";
import { AppButton, AppCard, AppIcon, AppLoading, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import {
  BaraqGoldThread,
  BaraqLiveIcon,
  BaraqLiveProgressLine,
  BaraqOfflineState,
  BaraqSectionHeader,
  BaraqSuccessFlash,
  BaraqToast,
  useBaraqProgressState,
} from "../../../design";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useAIJobQuery, useCancelAIJobMutation, useRefreshAIJobMutation } from "../api/aiJobsQueries";
import { AIJobErrorState, AIJobFeedback, AIJobProgressIndicator, AIJobStatusCard } from "../components";
import { reconcileTrackedAIJob } from "../storage/activeAIJobsStorage";
import { isActiveAIJobStatus } from "../types";
import { openAIJobResult } from "../utils/aiJobRouter";

type Props = NativeStackScreenProps<AppStackParamList, "AIJobProgress">;

const safeResultText = (value: Record<string, unknown>): string => {
  try {
    const text = JSON.stringify(value, null, 2);
    return text.length > 6_000 ? `${text.slice(0, 6_000)}…` : text;
  } catch {
    return "تعذر عرض بيانات النتيجة.";
  }
};

const iconStateFor = (status: string): "idle" | "processing" | "success" | "error" => {
  if (status === "completed") return "success";
  if (status === "failed" || status === "canceled") return "error";
  if (status === "processing" || status === "validating") return "processing";
  return "idle";
};

export const AIJobProgressScreen = ({ navigation, route }: Props) => {
  const { jobId, label } = route.params;
  const jobQuery = useAIJobQuery(jobId);
  const cancelMutation = useCancelAIJobMutation();
  const refreshMutation = useRefreshAIJobMutation();
  const netInfo = useNetInfo();
  const [notice, setNotice] = useState<string | null>(null);
  const job = jobQuery.data;
  const isOffline = netInfo.isConnected === false || netInfo.isInternetReachable === false;
  const progressStatus = useBaraqProgressState(isOffline ? "offline" : job?.status);

  useEffect(() => {
    if (job) void reconcileTrackedAIJob(job);
  }, [job]);

  const resultText = useMemo(
    () => (job?.result_payload && Object.keys(job.result_payload).length ? safeResultText(job.result_payload) : null),
    [job?.result_payload],
  );

  if (jobQuery.isLoading && !job) {
    return <AppShell backgroundColor="surface.background"><AppLoading label="جارٍ تحميل حالة المهمة..." size="large" style={{ flex: 1 }} /></AppShell>;
  }
  if (jobQuery.isError || !job) {
    return (
      <AppShell backgroundColor="surface.background">
        <View style={{ flex: 1, gap: spacing.md, justifyContent: "center" }}>
          <AppText align="center" color="semantic.error" variant="title">تعذر تحميل المهمة</AppText>
          <AppText align="center" color="text.secondary" variant="bodySmall">{jobQuery.error?.message ?? "لم تعد المهمة متاحة."}</AppText>
          <AppButton fullWidth onPress={() => void jobQuery.refetch()} title="إعادة المحاولة" />
        </View>
      </AppShell>
    );
  }

  const active = isActiveAIJobStatus(job.status);
  const refresh = async () => {
    setNotice(null);
    try {
      await refreshMutation.mutateAsync(job.public_id);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "تعذر تحديث حالة المهمة.");
    }
  };
  const cancel = async () => {
    setNotice(null);
    try {
      await cancelMutation.mutateAsync(job.public_id);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "تعذر إلغاء المهمة.");
    }
  };
  const openResult = () => {
    const outcome = openAIJobResult(navigation, job, { replaceCurrent: true });
    if (!outcome.opened) setNotice(outcome.message);
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <ScrollView contentContainerStyle={{ gap: spacing.lg }}>
        <View style={{ position: "relative" }}>
          <BaraqSectionHeader description="تتغير هذه الحالة من استجابة الخادم فقط." title="حالة المهمة الذكية" />
          <BaraqSuccessFlash eventId={job.status === "completed" ? job.updated_at : null} />
        </View>
        {isOffline ? <BaraqOfflineState /> : null}
        <AIJobStatusCard job={job} label={label} />
        <AppCard style={{ gap: spacing.md }} variant="default">
          <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.sm }}>
            <BaraqLiveIcon label="مؤشر حالة المهمة" state={iconStateFor(job.status)} />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <AppText variant="title" weight="bold">التقدم المباشر</AppText>
              <AppText color="text.secondary" variant="caption">لا نعرض نسبة مئوية إلا إذا أرسلها الخادم.</AppText>
            </View>
          </View>
          <BaraqGoldThread active={!isOffline && active} variant="progress" />
          <BaraqLiveProgressLine status={progressStatus} />
          <AIJobProgressIndicator status={job.status} />
          {active ? <AppText color="text.muted" variant="caption">يتم التحديث تلقائيًا ما دام التطبيق في الواجهة والاتصال متاحًا.</AppText> : null}
        </AppCard>
        {job.status === "failed" ? <AIJobErrorState job={job} onRetry={() => navigation.goBack()} /> : null}
        {job.status === "completed" && resultText ? (
          <AppCard style={{ gap: spacing.sm }} variant="default">
            <AppText variant="title" weight="bold">النتيجة</AppText>
            <AppText color="text.secondary" variant="bodySmall">{resultText}</AppText>
          </AppCard>
        ) : null}
        {job.status === "completed" ? <AIJobFeedback publicId={job.public_id} /> : null}
        {notice ? <BaraqToast message={notice} tone="error" /> : null}
        {active ? (
          <View style={{ gap: spacing.sm }}>
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="text.primary" name="refresh-outline" size={17} />}
              loading={refreshMutation.isPending}
              onPress={() => void refresh()}
              title="تحديث حالة المهمة"
              variant="secondary"
            />
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="brand.primary" name="close-circle-outline" size={17} />}
              loading={cancelMutation.isPending}
              onPress={() => void cancel()}
              title="إلغاء المهمة"
              variant="ghost"
            />
          </View>
        ) : null}
        {job.status === "completed" && job.result_id ? (
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="open-outline" size={17} />}
            onPress={openResult}
            title="فتح النتيجة"
          />
        ) : null}
        <AppButton
          fullWidth
          leftIcon={<AppIcon color="brand.primary" name="arrow-back-outline" size={17} />}
          onPress={() => navigation.goBack()}
          title="العودة"
          variant="ghost"
        />
      </ScrollView>
    </AppShell>
  );
};