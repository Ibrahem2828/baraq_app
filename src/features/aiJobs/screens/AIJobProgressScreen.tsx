import { ui } from "../../../config/language";
import React, { useRef, useState } from "react";
import { View } from "react-native";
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
import { plain, positive, record, tokenLabel, uuid } from "../../conversation/content";
import { isActiveAIJobStatus } from "../types";
import { openAIJobResult } from "../utils/aiJobRouter";
import { ratingKindForResultType } from "../utils/rating";

type Props = NativeStackScreenProps<AppStackParamList, "AIJobProgress">;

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
  const phase = job?.status === "output_ready" || job?.status === "materializing" ? "validating" : job?.status;
  const progressStatus = useBaraqProgressState(isOffline ? "offline" : phase);

  const updating = useRef(false);

  if (jobQuery.isLoading && !job) {
    return <AppShell backgroundColor="surface.background"><AppLoading label={ui("جارٍ تحميل حالة المهمة...")} size="large" style={{ flex: 1 }} /></AppShell>;
  }
  if (jobQuery.isError || !job || !uuid(jobId) || job.public_id !== jobId) {
    return (
      <AppShell backgroundColor="surface.background">
        <View style={{ flex: 1, gap: spacing.md, justifyContent: "center" }}>
          <AppText align="center" color="semantic.error" variant="title">{ui("تعذر تحميل المهمة")}</AppText>
          <AppText align="center" color="text.secondary" variant="bodySmall">{ui("لم تعد المهمة متاحة.")}</AppText>
          <AppButton fullWidth onPress={() => uuid(jobId) ? void jobQuery.refetch() : navigation.goBack()} title={ui("إعادة المحاولة")} />
        </View>
      </AppShell>
    );
  }

  const active = isActiveAIJobStatus(job.status);
  const tokens = tokenLabel(job.input_tokens, job.output_tokens);
  const input = record(job.input_payload);
  const message = job.character === "kholasa" ? plain(input.instructions) : job.character === "khota"
    && positive(input.daily_available_minutes) ? "دقائق الدراسة يوميًا " + positive(input.daily_available_minutes) : "";
  const update = async (cancel: boolean) => {
    if (updating.current || isOffline || !active) return;
    updating.current = true;
    setNotice(null);
    try {
      if (cancel) await cancelMutation.mutateAsync(job.public_id);
      else await refreshMutation.mutateAsync(job.public_id);
    } catch {
      setNotice("تعذّر تأكيد التغيير. حدّث حالة المهمة قبل المتابعة.");
    } finally { updating.current = false; }
  };
  const retryFromSource = () => {
    // A retry reopens the composer. Only an explicit submit starts another job.
    const assistant = job.character;
    if (assistant === "khota" || assistant === "kholasa") {
      const sourceId = positive(job.source);
      const collectionId = positive(job.collection);
      if (sourceId) { navigation.navigate("SourceUse", { sourceId, assistant }); return; }
      if (collectionId) { navigation.navigate("CollectionUse", { collectionId, assistant }); return; }
    }
    navigation.goBack();
  };
  const openResult = () => {
    const outcome = openAIJobResult(navigation, job);
    if (!outcome.opened) setNotice(outcome.message);
  };

  return (
    <AppShell backgroundColor="surface.background" scroll>
      <View style={{ gap: spacing.lg }}>
        <View style={{ position: "relative" }}>
          <BaraqSectionHeader description={ui("تتغير هذه الحالة من استجابة الخادم فقط.")} title={ui("حالة المهمة الذكية")} />
          <BaraqSuccessFlash eventId={job.status === "completed" ? job.updated_at : null} />
        </View>
        {isOffline ? <BaraqOfflineState /> : null}
        <AIJobStatusCard job={job} label={plain(label, 255)} />
        {message ? <AppCard style={{ gap: spacing.sm }} variant="muted">
          <AppText weight="bold">{ui("طلبك")}</AppText><AppText selectable>{message}</AppText>
        </AppCard> : null}
        {tokens ? <AppText color="text.secondary">{tokens}</AppText> : null}
        {positive(job.source) ? <AppButton variant="ghost" title={ui("عرض المصدر")}
          onPress={() => navigation.navigate("SourceDetails", { sourceId: job.source as number })} /> : null}
        {positive(job.collection) ? <AppButton variant="ghost" title={ui("عرض المجلد")}
          onPress={() => navigation.navigate("CollectionDetails", { collectionId: job.collection as number })} /> : null}
        <AppCard style={{ gap: spacing.md }} variant="default">
          <View style={{ alignItems: "center", flexDirection: getDirectionalRow(), gap: spacing.sm }}>
            <BaraqLiveIcon label={ui("مؤشر حالة المهمة")} state={iconStateFor(job.status)} />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <AppText variant="title" weight="bold">{ui("التقدم المباشر")}</AppText>
              <AppText color="text.secondary" variant="caption">{ui("لا نعرض نسبة مئوية إلا إذا أرسلها الخادم.")}</AppText>
            </View>
          </View>
          <BaraqGoldThread active={!isOffline && active} variant="progress" />
          <BaraqLiveProgressLine status={progressStatus} />
          <AIJobProgressIndicator status={job.status} />
          {active ? <AppText color="text.muted" variant="caption">{ui("يتم التحديث تلقائيًا ما دام التطبيق في الواجهة والاتصال متاحًا.")}</AppText> : null}
        </AppCard>
        {job.status === "failed" ? <AIJobErrorState job={job} onRetry={retryFromSource} /> : null}
        {job.status === "completed" && !job.result_id ? <AppText>{ui("لا يوجد مرجع نتيجة متاح لهذه المهمة.")}</AppText> : null}
        {job.status === "completed" ? (
          <AIJobFeedback key={job.public_id} kind={ratingKindForResultType(job.result_type)} publicId={job.public_id} />
        ) : null}
        {notice ? <BaraqToast message={notice} tone="error" /> : null}
        {active ? (
          <View style={{ gap: spacing.sm }}>
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="text.primary" name="refresh-outline" size={17} />}
              loading={refreshMutation.isPending}
              disabled={isOffline || cancelMutation.isPending}
              onPress={() => void update(false)}
              title={ui("تحديث حالة المهمة")}
              variant="secondary"
            />
            <AppButton
              fullWidth
              leftIcon={<AppIcon color="brand.primary" name="close-circle-outline" size={17} />}
              loading={cancelMutation.isPending}
              disabled={isOffline || refreshMutation.isPending}
              onPress={() => void update(true)}
              title={ui("إلغاء المهمة")}
              variant="ghost"
            />
          </View>
        ) : null}
        {job.status === "completed" && job.result_id ? (
          <AppButton
            fullWidth
            leftIcon={<AppIcon color="text.inverse" name="open-outline" size={17} />}
            onPress={openResult}
            title={ui("فتح النتيجة")}
          />
        ) : null}
        <AppButton
          fullWidth
          leftIcon={<AppIcon color="brand.primary" name="arrow-back-outline" size={17} />}
          onPress={() => navigation.goBack()}
          title={ui("العودة")}
          variant="ghost"
        />
      </View>
    </AppShell>
  );
};
