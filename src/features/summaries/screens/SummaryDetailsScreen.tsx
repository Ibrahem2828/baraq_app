import { SaveOffline, useRemoveDeniedCopy } from "../../studyPlans/local/OfflineShelf";
import React, { useState } from "react";
import { Alert, ScrollView, Share, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { assets } from "../../../assets/assets";
import { AppShell } from "../../../components/layout";
import {
  AppButton,
  AppCard,
  AppErrorState,
  AppIcon,
  AppProgressBar,
  AppText,
} from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { BaraqSectionHeader, BaraqSkeleton } from "../../../design/components";
import type { AppStackParamList } from "../../../navigation/types";
import { spacing } from "../../../theme";
import { useQuery } from "@tanstack/react-query";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { useAuthStore } from "../../../store/authStore";
import { getAIJob, listAIJobs } from "../../aiJobs/api/aiJobsApi";
import { AIJobFeedback } from "../../aiJobs/components";
import { linkedResult, positive, studyContent, uuid } from "../../conversation/content";
import { useSourceCollectionSourcesQuery } from "../../sources/api/sourceCollectionsQueries";
import { getCollectionSources } from "../../sources/utils/sourceFormatters";
import { StudyDeck } from "../StudyDeck";
import { useSummaryQuery } from "../api/summariesQueries";

type Props = NativeStackScreenProps<AppStackParamList, "SummaryDetails">;

export const SummaryDetailsScreen = ({ navigation, route }: Props) => {
  const { summaryId, jobId, rescue } = route.params;
  const query = useSummaryQuery(summaryId);
  useRemoveDeniedCopy(summaryId, query.error?.status);
  const user = useAuthStore(state => state.isAuthenticated ? state.user?.id : undefined);
  const generation = getSessionGeneration();
  const valid = !!user && !!positive(summaryId) && query.isSuccess && positive(query.data?.id) === summaryId;
  const members = useSourceCollectionSourcesQuery(valid ? positive(query.data?.collection) : undefined);
  // The Summary resource can omit flashcards. Read a verified completed job, never create one.
  const result = useQuery({
    queryKey: ["summaries", "cards", user, generation, summaryId, jobId],
    enabled: valid,
    retry: false,
    queryFn: async () => {
      let id = jobId;
      if (!id) {
        const rows = await listAIJobs({ page: "1", page_size: "20", ordering: "-created_at" });
        id = Array.isArray(rows) ? rows.find(job => linkedResult(job, summaryId))?.public_id : undefined;
      }
      if (!uuid(id) || generation !== getSessionGeneration()) return null;
      const job = await getAIJob(id);
      if (generation !== getSessionGeneration() || !linkedResult(job, summaryId) || job.public_id !== id) return null;
      return { id, payload: job.result_payload };
    },
  });
  const [notice, setNotice] = useState<string | null>(null);

  if (query.isLoading) {
    return (
      <AppShell backgroundColor="surface.background">
        <View style={{ gap: spacing.lg }}>
          <BaraqSkeleton height={28} width="70%" />
          <View style={{ flexDirection: getDirectionalRow(), gap: spacing.sm }}>
            <BaraqSkeleton height={36} width={90} />
            <BaraqSkeleton height={36} width={90} />
          </View>
          <View style={{ gap: spacing.sm }}>
            <BaraqSkeleton height={14} />
            <BaraqSkeleton height={14} />
            <BaraqSkeleton height={14} width="85%" />
            <BaraqSkeleton height={14} width="60%" />
          </View>
        </View>
      </AppShell>
    );
  }

  if (!valid || !query.data) {
    return (
      <AppShell backgroundColor="surface.background">
        <AppErrorState
          description="تعذّر التحقق من هذا الملخّص."
          imageSource={assets.empty.apiError}
          onAction={() => user && positive(summaryId) ? void query.refetch() : navigation.goBack()}
          title="تعذر تحميل الملخص"
        />
      </AppShell>
    );
  }

  const content = studyContent(query.data, result.isSuccess ? result.data?.payload : undefined,
    members.isSuccess ? getCollectionSources(members.data) : []);
  const { title, source, collection, score, body, points, terms, references, cards, questions } = content;
  const current = () => generation === getSessionGeneration() && user === useAuthStore.getState().user?.id && navigation.isFocused();
  const copy = async () => {
    if (!current() || !body) return;
    try {
      const done = await Clipboard.setStringAsync(body);
      setNotice(done ? "تم نسخ النص." : "تعذّر النسخ.");
    } catch { setNotice("تعذّر النسخ."); }
  };
  const share = () => Alert.alert("مشاركة الملخّص", "ستشارك عنوان الملخّص ونصه خارج برّاق. تأكّد من خلوهما من معلومات خاصة.", [
    { text: "إلغاء", style: "cancel" },
    { text: "متابعة", onPress: () => {
      if (current() && body) void Share.share({ title, message: ["برّاق · خلاصة", title, body].join("\n\n") })
        .catch(() => setNotice("تعذّرت المشاركة."));
    } },
  ]);
  const plan = () => {
    if (source) navigation.navigate("SourceUse", { sourceId: source, assistant: "khota", summaryId });
    else if (collection) navigation.navigate("CollectionUse", { collectionId: collection, assistant: "khota", summaryId });
    else navigation.navigate("Khota");
  };
  const link = (id: number, page?: number) => <AppButton variant="ghost" size="sm"
    title={page ? "عرض المصدر · ص " + page : "عرض المصدر"}
    onPress={() => navigation.navigate("SourceDetails", { sourceId: id })} />;
  return (
    <AppShell backgroundColor="surface.background">
      <ScrollView contentContainerStyle={{ gap: spacing.lg }}>
        <AppText variant="h2" weight="bold">{title}</AppText>
        {source ? link(source) : null}
        {collection ? <AppButton title="عرض المجلد" variant="ghost"
          onPress={() => navigation.navigate("CollectionDetails", { collectionId: collection })} /> : null}
        {score !== null ? <AppProgressBar label={"جودة الملخّص · " + score + "%"} progress={score / 100} tone="blue" /> : null}
        <AppCard style={{ gap: spacing.md }} variant="elevated">
          <BaraqSectionHeader showThread={false} title="الملخّص الدراسي" />
          <AppText selectable>{body || "لا يوجد نص ملخّص محفوظ."}</AppText>
          {body ? <>
            <AppButton title="نسخ" variant="secondary" onPress={() => void copy()} />
            <AppButton title="مشاركة" variant="ghost" onPress={share} />
          </> : null}
          {notice ? <AppText accessibilityLiveRegion="polite">{notice}</AppText> : null}
        </AppCard>
        {points.length ? <AppCard style={{ gap: spacing.md }}>
          <BaraqSectionHeader showThread={false} title="النقاط الأساسية" />
          {points.map((point, i) => <View key={i} style={{ gap: spacing.xs }}>
            <AppText selectable>{point.text}</AppText>
            {point.linked ? link(point.linked, point.page) : null}
          </View>)}
        </AppCard> : null}
        {references.length ? <AppCard style={{ gap: spacing.md }}>
          <BaraqSectionHeader showThread={false} title="مراجع الملخّص" />
          {references.map((ref, i) => <View key={i}>
            <AppText>{ref.label}{ref.page ? " · ص " + ref.page : ""}</AppText>
            {ref.linked ? link(ref.linked) : null}
          </View>)}
        </AppCard> : null}
        {terms.length ? <AppCard style={{ gap: spacing.md }}>
          <BaraqSectionHeader showThread={false} title="المصطلحات المهمة" />
          {terms.map((term, i) => <View key={i}>
            <AppText weight="bold" selectable>{term.label}</AppText>
            {term.detail ? <AppText selectable>{term.detail}</AppText> : null}
          </View>)}
        </AppCard> : null}
        {result.isLoading ? <AppText>جارٍ جلب البطاقات المحفوظة…</AppText> :
          <StudyDeck key={[user, generation, summaryId, rescue].join("/")} summaryId={summaryId}
            cards={cards} jobId={result.data?.id} rescue={rescue} />}
        {cards.length ? <SaveOffline data={{ kind: "cards", id: summaryId, title,
          cards: cards.map(({ front, back }) => ({ front, back })) }} /> : null}
        {result.isError ? <AppButton title="إعادة تحميل البطاقات" onPress={() => void result.refetch()} /> : null}
        {!jobId && result.isSuccess && !result.data ? <AppText>للبطاقات الأقدم، افتح النتيجة من سجلّ خلاصة.</AppText> : null}
        {questions.length ? <AppCard style={{ gap: spacing.sm }}>
          <BaraqSectionHeader showThread={false} title="أسئلة للمراجعة الذاتية" />
          {questions.map((question, i) => <AppText key={i} selectable>{question}</AppText>)}
        </AppCard> : null}
        {/* Rating sits where the student finishes reading, and only for a verified completed job. */}
        {result.data?.id ? (
          <AIJobFeedback
            key={[user, generation, summaryId, result.data.id].join("/")}
            kind="summary"
            publicId={result.data.id}
          />
        ) : null}
        <AppButton leftIcon={<AppIcon name="calendar-outline" size={18} color="text.inverse" />}
          title="متابعة الدراسة مع خُطى" onPress={plan} />
      </ScrollView>
    </AppShell>
  );
};
