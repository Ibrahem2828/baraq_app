import { ExamFields } from "../studyPlans/local/Controls";
import { localDay, planInput } from "../studyPlans/local/schedule";
import React, { useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useIsFocused } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNetInfo } from "@react-native-community/netinfo";
import { AppButton, AppCard, AppLoading, AppText } from "../../components/ui";
import { AppTextInput } from "../../components/forms";
import { isCharacterAvailable } from "../../config/featureFlags";
import { spacing } from "../../theme";
import type { AppStackParamList } from "../../navigation/types";
import { navigateToTab } from "../../navigation/navigateToTab";
import { navigateTo } from "../../navigation/guardedNavigation";
import { useAuthStore } from "../../store/authStore";
import { getSessionGeneration } from "../../services/auth/sessionCleanup";
import { useUserSubjectsQuery } from "../subjects/api/subjectsQueries";
import { useCreateAIJobMutation } from "../aiJobs/api/aiJobsQueries";
import { listAIJobs } from "../aiJobs/api/aiJobsApi";
import { aiJobStatusLabel } from "../aiJobs/components/AIJobStatusCard";
import type { SourceCapabilities } from "../sources/types";
import { claim, history, minutes, plain, positive, uuid } from "./content";

type Assistant = "kholasa" | "khota";
type Target = {
  kind: "source" | "collection";
  id: number;
  ready: boolean;
  capabilities?: Partial<SourceCapabilities> | null;
};
type Props = {
  navigation: Pick<NativeStackNavigationProp<AppStackParamList>, "navigate" | "push" | "isFocused" | "dispatch">;
  initial?: Assistant;
  summaryId?: number;
  target?: Target;
};
const pending = new Set<string>();

export function Conversation({ navigation, target, summaryId, initial = "kholasa" }: Props) {
  const [assistant, choose] = useState<Assistant>(initial === "khota" ? "khota" : "kholasa");
  const [page, setPage] = useState(1);
  const [draft, setDraft] = useState("");
  const [exam, setExam] = useState("");
  const [rest, setRest] = useState("");
  const [time, setTime] = useState("60");
  const [subject, setSubject] = useState<number>();
  const [error, setError] = useState("");
  const [uncertain, setUncertain] = useState(false);
  const user = useAuthStore(s => s.isAuthenticated ? s.user?.id : undefined);
  const generation = getSessionGeneration();
  const focused = useIsFocused();
  const online = useNetInfo();
  const offline = online.isConnected === false || online.isInternetReachable === false;
  const mutation = useCreateAIJobMutation();
  const query = useQuery({
    queryKey: ["aiJobs", "conversation", user, generation, page],
    enabled: Boolean(user && focused),
    refetchOnMount: "always",
    queryFn: async () => {
      const rows = await listAIJobs({ page: String(page), page_size: "20", ordering: "-created_at" });
      if (!Array.isArray(rows) || getSessionGeneration() !== generation) throw new Error("history");
      return rows;
    },
  });
  const rows = history(query.data, assistant, target?.kind, target?.id);
  const summary = assistant === "kholasa";
  const capability = target?.capabilities?.[assistant];
  const enabled = target?.ready && isCharacterAvailable(assistant) && capability?.available === true
    && Array.isArray(capability.actions) && capability.actions.includes(summary ? "summarize" : "create_study_plan");
  const busy = mutation.isPending;
  const active = page === 1 && rows.some(row => !["completed", "failed", "canceled"].includes(row.status));
  const current = () => generation === getSessionGeneration() && useAuthStore.getState().user?.id === user
    && useAuthStore.getState().isAuthenticated && navigation.isFocused();

  const send = async () => {
    if (!target || !user || !enabled || busy || offline || active || page !== 1 || !query.isSuccess || query.isFetching || query.isError || uncertain || !current() || !positive(target.id)) return;
    const duration = minutes(time);
    if (!summary && (!positive(subject) || !duration)) {
      setError("اختر المادة وحدّد وقت الدراسة من 20 إلى 720 دقيقة.");
      return;
    }
    const options = summary ? undefined : planInput(localDay(), subject ?? 0, duration ?? 0, exam, rest);
    if (options && !options.input) {
      setError(options.error ?? "راجع مواعيد الخطة.");
      return;
    }
    const release = claim(pending, [user, generation, target.kind, target.id, assistant].join("/"));
    if (!release) return;
    setError("");
    try {
      const selection = target.kind === "source" ? { source: target.id } : { collection: target.id };
      const job = await mutation.mutateAsync(summary ? {
        ...selection, task_type: "kholasa_generate_summary",
        input: draft.trim() ? { instructions: draft.trim() } : {},
      } : {
        ...selection, task_type: "khota_generate_plan", subject, input: options?.input,
      });
      if (!current()) return;
      if (!uuid(job.public_id) || job.character !== assistant || positive(job[target.kind]) !== target.id) {
        setUncertain(true);
        setError("لم نتمكّن من مطابقة الرد بالمرفق. راجع السجل قبل المحاولة مجددًا.");
        return;
      }
      setUncertain(true);
      setDraft("");
      setPage(1);
      navigateTo(navigation, "AIJobProgress", { jobId: job.public_id });
    } catch {
      if (current()) {
        setUncertain(true);
        setError("تعذّر تأكيد الطلب. راجع سجل المهام قبل إعادة المحاولة لتجنّب طلب مكرّر.");
      }
    } finally { release(); }
  };

  if (!user) return null;
  return (
    <View style={{ gap: spacing.lg }}>
      {target ? <View style={{ gap: spacing.sm }}>
        {(["kholasa", "khota"] as const).map(key => (
          <AppButton key={key} title={key === "kholasa" ? "خلاصة" : "خُطى"}
            variant={key === assistant ? "primary" : "secondary"} disabled={busy}
            onPress={() => { choose(key); setPage(1); if (!uncertain) setError(""); }} />
        ))}
      </View> : null}
      <AppCard variant="default" style={{ gap: spacing.md }}>
        {!summary && summaryId && positive(summaryId) ? <AppButton variant="ghost" disabled={busy}
          title="مراجعة الملخّص الأصلي" onPress={() => navigateTo(navigation, "SummaryDetails", { summaryId })} /> : null}
        <AppText variant="title" weight="bold">{summary ? "سجلّ خلاصة" : "سجلّ خُطى"}</AppText>
        {query.isLoading ? <AppLoading label="جارٍ تحميل السجل…" /> :
          query.isError ? <AppText accessibilityRole="alert">تعذّر تحميل السجل.</AppText> :
          rows.length === 0 ? <AppText>لا توجد طلبات مطابقة في هذه الصفحة.</AppText> :
          rows.map(row => (
            <View key={row.public_id} style={{ gap: spacing.xs }}>
              <AppText color="text.secondary" variant="caption">{new Date(row.created_at).toLocaleString("ar")}</AppText>
              <AppText weight="semiBold">{summary ? "طلب تلخيص" : "طلب خطة دراسية"} · {row.collection ? "مجلد" : row.source ? "ملف" : "مادة"}</AppText>
              <AppText>{aiJobStatusLabel(row.status)}</AppText>
              <AppButton size="sm" variant="secondary" title={row.status === "completed" ? "عرض النتيجة والاستهلاك" : "تفاصيل الطلب"}
                onPress={() => navigateTo(navigation, "AIJobProgress", { jobId: row.public_id })} />
            </View>
          ))}
        {page > 1 ? <AppButton variant="ghost" title="طلبات أحدث" onPress={() => setPage(page - 1)} /> : null}
        {query.data?.length === 20 ? <AppButton variant="ghost" title="طلبات أقدم" onPress={() => setPage(page + 1)} /> : null}
        <AppButton title={uncertain ? "مراجعة أحدث الطلبات" : "تحديث السجل"} variant="ghost" loading={query.isFetching}
          onPress={async () => {
            if (page !== 1) { setPage(1); return; }
            const refreshed = await query.refetch();
            if (refreshed.isSuccess && current()) { setUncertain(false); setError(""); }
          }} />
      </AppCard>
      {!summary ? <AppCard style={{ gap: spacing.sm }}>
        <AppText weight="bold">ماذا تريد أن تنجز الآن؟</AppText>
        <AppText variant="caption">استخدم خططك الحالية دون استهلاك رصيد الذكاء الاصطناعي.</AppText>
        <AppButton variant="secondary" title="لديّ ١٥ دقيقة" disabled={busy}
          onPress={() => navigation.push("TodayTasks", { quick: true })} />
        <AppButton variant="secondary" title="أريد تعديل موعد أو حساب ضغط الامتحان" disabled={busy}
          onPress={() => navigateToTab(navigation, "Plans")} />
        <AppButton variant="ghost" title="سأضع خطة يدوية" disabled={busy}
          onPress={() => navigateTo(navigation, "StudyPlanCreate")} />
      </AppCard> : null}
      <AppCard variant="elevated" style={{ gap: spacing.md }}>
        {!target ? <AppText>اختر ملفًا أو مجلدًا من المكتبة ثم افتح «استخدام مع الشخصيات» لكتابة طلبك.</AppText> :
          !enabled ? <AppText>هذا المرفق غير جاهز أو لم يُتح الخادم هذه الخدمة له.</AppText> :
          <>
            {summary ? <AppTextInput label="تعليمات لخلاصة (اختياري)" multiline maxLength={1000}
              placeholder="ما النقاط التي تريد التركيز عليها؟" value={draft} onChangeText={setDraft} disabled={busy} /> :
              <>
                <SubjectChoice value={subject} onChange={setSubject} disabled={busy} />
                <AppTextInput label="دقائق الدراسة يوميًا" keyboardType="number-pad" maxLength={3}
                  inputDirection="ltr" value={time} onChangeText={setTime} disabled={busy} />
                <ExamFields exam={exam} rest={rest} onExam={setExam} onRest={setRest} disabled={busy} />
                <AppText variant="caption">دون موعد امتحان، تبدأ الخطة اليوم وتستمر أسبوعًا. يخضع التوليد الذكي لشروط رصيدك.</AppText>
              </>}
            {page > 1 ? <AppButton title="العودة لأحدث الطلبات قبل الإرسال" onPress={() => setPage(1)} /> : null}
            {active ? <AppText>لديك طلب جارٍ في السجل. راجعه قبل إرسال طلب آخر.</AppText> : null}
            {query.isError ? <AppText>حدّث السجل قبل إرسال الطلب.</AppText> : null}
            <AppText color="text.secondary" variant="bodySmall">قد يُحتسب الطلب الجديد من حصتك. يمكنك فتح النتائج السابقة من السجل.</AppText>
            {offline || error ? <AppText accessibilityRole="alert" color="semantic.error">{offline ? "الاتصال غير متاح حاليًا." : error}</AppText> : null}
            <AppButton testID="assistant-send" fullWidth loading={busy} disabled={offline || uncertain || page !== 1 || !query.isSuccess || query.isFetching || query.isError || active}
              title={summary ? "إرسال طلب التلخيص" : "توليد خطة بالذكاء الاصطناعي"} onPress={() => void send()} />
          </>}
        <AppButton disabled={busy} title="اختيار مرفق من المكتبة" variant="secondary" onPress={() => navigateToTab(navigation, "Library")} />
        <AppButton disabled={busy} title="رفع ملف جديد" variant="ghost" onPress={() => navigateTo(navigation, "SourceUpload")} />
      </AppCard>
    </View>
  );
}

function SubjectChoice({ value, onChange, disabled }: { value?: number; onChange: (id: number) => void; disabled: boolean }) {
  const subjects = useUserSubjectsQuery({ page_size: 100 });
  return <View style={{ gap: spacing.sm }}>
    <AppText weight="semiBold">مادة الخطة</AppText>
    {subjects.isError ? <AppButton variant="ghost" title="إعادة تحميل المواد" onPress={() => void subjects.refetch()} /> : null}
    {subjects.isLoading ? <AppLoading label="جارٍ تحميل المواد…" /> : null}
    {subjects.data?.results.length === 0 ? <AppText>اختر مادة من إعدادات ملفك الدراسي أولًا.</AppText> : null}
    {subjects.data?.results.map(({ subject }) => <AppButton key={subject.id} disabled={disabled}
      title={plain(subject.name, 120)} variant={value === subject.id ? "primary" : "secondary"}
      onPress={() => onChange(subject.id)} />)}
  </View>;
}
