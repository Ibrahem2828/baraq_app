import { ui, uiLocale } from "../../config/language";
import { CompanionRail } from "../characters/components/CompanionRail";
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
import { listAIJobPage } from "../aiJobs/api/aiJobsApi";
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
  embedded?: boolean;
  project?: string;
  summaryId?: number;
  target?: Target;
};
const pending = new Set<string>();

export function Conversation({ navigation, target, summaryId, embedded, project, initial = "kholasa" }: Props) {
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
    queryKey: ["aiJobs", "conversation", user, generation, project, assistant, target?.kind, target?.id, page],
    enabled: Boolean(user && focused),
    refetchOnMount: "always",
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (project && target) {
        params.project = project;
        params.character = assistant;
        params[target.kind] = String(target.id);
        params.transcript = "1";
      }
      const { results: rows, more } = await listAIJobPage({ ...params, page: String(page), page_size: "20", ordering: "-created_at" });
      if (!Array.isArray(rows) || getSessionGeneration() !== generation) throw new Error("history");
      return { more, rows: project ? rows.filter(row => row?.project === project) : rows };
    },
  });
  const rows = history(query.data?.rows, assistant, target?.kind, target?.id);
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
      setError(ui("اختر المادة وحدّد وقت الدراسة من 20 إلى 720 دقيقة."));
      return;
    }
    const options = summary ? undefined : planInput(localDay(), subject ?? 0, duration ?? 0, exam, rest);
    if (options && !options.input) {
      setError(options.error ?? ui("راجع مواعيد الخطة."));
      return;
    }
    const release = claim(pending, [user, generation, target.kind, target.id, assistant].join("/"));
    if (!release) return;
    setError("");
    try {
      const selection = target.kind === "source" ? { source: target.id } : { collection: target.id };
      const job = await mutation.mutateAsync(summary ? {
        ...selection, ...(project ? { project } : {}), task_type: "kholasa_generate_summary",
        input: draft.trim() ? { instructions: draft.trim() } : {},
      } : {
        ...selection, ...(project ? { project } : {}), task_type: "khota_generate_plan", subject, input: options?.input,
      });
      if (!current()) return;
      if ((project && job.project !== project) || !uuid(job.public_id) || job.character !== assistant || positive(job[target.kind]) !== target.id) {
        setUncertain(true);
        setError(ui("لم نتمكّن من مطابقة الرد بالمرفق. راجع السجل قبل المحاولة مجددًا."));
        return;
      }
      setUncertain(true);
      setDraft("");
      setPage(1);
      navigateTo(navigation, "AIJobProgress", { jobId: job.public_id });
    } catch {
      if (current()) {
        setUncertain(true);
        setError(ui("تعذّر تأكيد الطلب. راجع سجل المهام قبل إعادة المحاولة لتجنّب طلب مكرّر."));
      }
    } finally { release(); }
  };

  if (!user) return null;
  return (
    <View style={{ gap: spacing.lg }}>
      {target && !embedded && <CompanionRail assistant={assistant} busy={busy}
        choose={key => { choose(key); setPage(1); if (!uncertain) setError(""); }}
        openCompanion={key => navigateTo(navigation, { fahes: "Fahes", sada: "Sada", rasheed: "Rasheed" }[key] as "Fahes" | "Sada" | "Rasheed")} />}
      <AppCard variant="default" style={{ gap: spacing.md }}>
        {!summary && summaryId && positive(summaryId) ? <AppButton variant="ghost" disabled={busy}
          title={ui("مراجعة الملخّص الأصلي")} onPress={() => navigateTo(navigation, "SummaryDetails", { summaryId })} /> : null}
        <AppText variant="title" weight="bold">{summary ? ui("سجلّ خلاصة") : ui("سجلّ خُطى")}</AppText>
        {query.isLoading ? <AppLoading label={ui("جارٍ تحميل السجل…")} /> :
          query.isError ? <AppText accessibilityRole="alert">{ui("تعذّر تحميل السجل.")}</AppText> :
          rows.length === 0 ? <AppText>{ui("لا توجد طلبات مطابقة في هذه الصفحة.")}</AppText> :
          (embedded ? [...rows].reverse() : rows).map(row => (
            <View key={row.public_id} style={{ gap: spacing.xs }}>
              <AppText color="text.secondary" variant="caption">{new Date(row.created_at).toLocaleString(uiLocale())}</AppText>
              <AppText weight="semiBold">{summary ? ui("طلب تلخيص") : ui("طلب خطة دراسية")} · {row.collection ? ui("مجلد") : row.source ? ui("ملف") : ui("مادة")}</AppText>
              {embedded && !!plain(row.prompt) && <View style={{ alignSelf: "flex-start", maxWidth: "92%" }}>
                <AppCard variant="muted"><AppText selectable>{plain(row.prompt)}</AppText></AppCard>
              </View>}
              {embedded && row.status === "completed" && !!plain(row.answer) &&
                <View style={{ alignSelf: "flex-end", maxWidth: "94%" }}>
                  <AppText color="brand.primary" weight="bold">{summary ? ui("خُلاصة") : ui("خُطى")}</AppText>
                  <AppText selectable>{plain(row.answer, 4000)}</AppText>
                </View>}
              {embedded && row.status === "completed" && target?.kind === "source" &&
                Array.isArray(row.source_pages) && row.source_pages.length > 0 &&
                row.source_pages.every(n => Number.isSafeInteger(n) && n > 0 && n <= 100000) &&
                <AppButton variant="ghost" title={ui("صفحات المصدر") + " · " +
                  row.source_pages.slice(0, 12).map(n => n.toLocaleString(uiLocale())).join(" · ")}
                  onPress={() => navigateTo(navigation, "SourceDetails", { sourceId: target.id })} />}
              <AppText accessibilityLiveRegion="polite">{aiJobStatusLabel(row.status)}</AppText>
              <AppButton size="sm" variant="secondary" title={row.status === "completed" ? ui("عرض النتيجة والاستهلاك") : ui("تفاصيل الطلب")}
                onPress={() => navigateTo(navigation, "AIJobProgress", { jobId: row.public_id })} />
            </View>
          ))}
        {page > 1 ? <AppButton variant="ghost" title={ui("طلبات أحدث")} onPress={() => setPage(page - 1)} /> : null}
        {query.data?.more ? <AppButton variant="ghost" title={ui("طلبات أقدم")} onPress={() => setPage(page + 1)} /> : null}
        <AppButton title={uncertain ? ui("مراجعة أحدث الطلبات") : ui("تحديث السجل")} variant="ghost" loading={query.isFetching}
          onPress={async () => {
            if (page !== 1) { setPage(1); return; }
            const refreshed = await query.refetch();
            if (refreshed.isSuccess && current()) { setUncertain(false); setError(""); }
          }} />
      </AppCard>
      {!summary ? <AppCard style={{ gap: spacing.sm }}>
        <AppText weight="bold">{ui("ماذا تريد أن تنجز الآن؟")}</AppText>
        <AppText variant="caption">{ui("استخدم خططك الحالية دون استهلاك رصيد الذكاء الاصطناعي.")}</AppText>
        <AppButton variant="secondary" title={ui("لديّ ١٥ دقيقة")} disabled={busy}
          onPress={() => navigation.push("TodayTasks", { quick: true })} />
        <AppButton variant="secondary" title={ui("أريد تعديل موعد أو حساب ضغط الامتحان")} disabled={busy}
          onPress={() => navigateToTab(navigation, "Plans")} />
        <AppButton variant="ghost" title={ui("سأضع خطة يدوية")} disabled={busy}
          onPress={() => navigateTo(navigation, "StudyPlanCreate")} />
      </AppCard> : null}
      <AppCard variant="elevated" style={{ gap: spacing.md }}>
        {!target ? <AppText>{ui("اختر ملفًا أو مجلدًا من المكتبة ثم افتح «استخدام مع الشخصيات» لكتابة طلبك.")}</AppText> :
          !enabled ? <AppText>{ui("هذا المرفق غير جاهز أو لم يُتح الخادم هذه الخدمة له.")}</AppText> :
          <>
            {summary ? <AppTextInput label={ui("تعليمات لخلاصة (اختياري)")} multiline maxLength={1000}
              placeholder={ui("اكتب سؤالك أو طلبك إلى خُلاصة…")} value={draft} onChangeText={setDraft} disabled={busy} /> :
              <>
                <SubjectChoice value={subject} onChange={setSubject} disabled={busy} />
                <AppTextInput label={ui("دقائق الدراسة يوميًا")} keyboardType="number-pad" maxLength={3}
                  inputDirection="ltr" value={time} onChangeText={setTime} disabled={busy} />
                <ExamFields exam={exam} rest={rest} onExam={setExam} onRest={setRest} disabled={busy} />
                <AppText variant="caption">{ui("دون موعد امتحان، تبدأ الخطة اليوم وتستمر أسبوعًا. يخضع التوليد الذكي لشروط رصيدك.")}</AppText>
              </>}
            {page > 1 ? <AppButton title={ui("العودة لأحدث الطلبات قبل الإرسال")} onPress={() => setPage(1)} /> : null}
            {active ? <AppText>{ui("لديك طلب جارٍ في السجل. راجعه قبل إرسال طلب آخر.")}</AppText> : null}
            {query.isError ? <AppText>{ui("حدّث السجل قبل إرسال الطلب.")}</AppText> : null}
            <AppText color="text.secondary" variant="bodySmall">{ui("قد يُحتسب الطلب الجديد من حصتك. يمكنك فتح النتائج السابقة من السجل.")}</AppText>
            {offline || error ? <AppText accessibilityRole="alert" color="semantic.error">{offline ? ui("الاتصال غير متاح حاليًا.") : error}</AppText> : null}
            <AppButton testID="assistant-send" fullWidth loading={busy} disabled={offline || uncertain || page !== 1 || !query.isSuccess || query.isFetching || query.isError || active}
              title={summary ? ui("إرسال طلب التلخيص") : ui("توليد خطة بالذكاء الاصطناعي")} onPress={() => void send()} />
          </>}
        {!embedded && <><AppButton disabled={busy} title={ui("اختيار مرفق من المكتبة")} variant="secondary" onPress={() => navigateToTab(navigation, "Library")} />
        <AppButton disabled={busy} title={ui("رفع ملف جديد")} variant="ghost" onPress={() => navigateTo(navigation, "SourceUpload")} /></>}
      </AppCard>
    </View>
  );
}

function SubjectChoice({ value, onChange, disabled }: { value?: number; onChange: (id: number) => void; disabled: boolean }) {
  const subjects = useUserSubjectsQuery({ page_size: 100 });
  return <View style={{ gap: spacing.sm }}>
    <AppText weight="semiBold">{ui("مادة الخطة")}</AppText>
    {subjects.isError ? <AppButton variant="ghost" title={ui("إعادة تحميل المواد")} onPress={() => void subjects.refetch()} /> : null}
    {subjects.isLoading ? <AppLoading label={ui("جارٍ تحميل المواد…")} /> : null}
    {subjects.data?.results.length === 0 ? <AppText>{ui("اختر مادة من إعدادات ملفك الدراسي أولًا.")}</AppText> : null}
    {subjects.data?.results.map(({ subject }) => <AppButton key={subject.id} disabled={disabled}
      title={plain(subject.name, 120)} variant={value === subject.id ? "primary" : "secondary"}
      onPress={() => onChange(subject.id)} />)}
  </View>;
}
