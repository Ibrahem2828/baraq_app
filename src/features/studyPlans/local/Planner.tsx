import { ui } from "../../../config/language";
import React, { useRef, useState } from "react";
import { useNetInfo } from "@react-native-community/netinfo";
import { AppButton, AppCard, AppProgressBar, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { getSessionGeneration } from "../../../services/auth/sessionCleanup";
import { spacing } from "../../../theme";
import type { StudyPlanDetail } from "../types";
import { getStudyPlanDetailApi } from "../api/studyPlansApi";
import { useUpdateStudyTaskMutation } from "../api/studyPlansQueries";
import { ascii, constraints, distribute, localDay, moveTo, shift } from "./schedule";
import { ExamFields, MinutesSlider, useToday } from "./Controls";

type Props = { plan: StudyPlanDetail; blocked: boolean; onBusy: (busy: boolean) => boolean };
export function Planner({ plan, blocked, onBusy }: Props) {
  const [exam, setExam] = useState("");
  const [rest, setRest] = useState("");
  const [minutes, setMinutes] = useState(Math.max(15, Math.min(720, plan.daily_study_minutes || 60)));
  const [selection, select] = useState<number>();
  const [target, setTarget] = useState("");
  const [notice, notify] = useState("");
  const lock = useRef(false);
  const net = useNetInfo();
  const update = useUpdateStudyTaskMutation();
  const today = useToday();
  const from = today > plan.start_date ? today : plan.start_date;
  const range = constraints(from, plan.end_date, exam, rest);
  const days = range.days ?? [];
  const result = distribute(plan.tasks, days, minutes);
  const chosen = plan.tasks.find(task => task.id === selection);
  const payload = chosen && moveTo(plan.tasks, chosen.id, ascii(target), days, minutes);
  const offline = net.isConnected === false || net.isInternetReachable === false;
  const editable = plan.status === "active" || plan.status === "draft";
  const save = async () => {
    if (!payload || !chosen || offline || blocked || !editable || lock.current || today !== localDay()) return;
    if (!onBusy(true)) return;
    lock.current = true;
    notify("");
    const session = getSessionGeneration();
    try {
      const fresh = await getStudyPlanDetailApi(plan.id);
      if (session !== getSessionGeneration()) return;
      if (fresh.id !== plan.id || fresh.updated_at !== plan.updated_at || fresh.status !== plan.status
          || JSON.stringify(fresh.tasks) !== JSON.stringify(plan.tasks) || today !== localDay()) {
        notify("تغيّرت الخطة أو بدأ يوم جديد. حدّث الخطة قبل الحفظ.");
        return;
      }
      const saved = await update.mutateAsync({ taskId: chosen.id, planId: plan.id, payload });
      if (session !== getSessionGeneration()) return;
      if (saved.id !== chosen.id || saved.task_date !== payload.task_date || saved.order !== payload.order)
        throw new Error("Unconfirmed move");
      notify("حُفظ موعد المهمة في " + saved.task_date);
      select(undefined);
    } catch {
      notify("لم يتأكد الحفظ. راجع موعد المهمة قبل إعادة المحاولة.");
    } finally { lock.current = false; onBusy(false); }
  };
  return <AppCard variant="elevated" style={{ gap: spacing.md }}>
    <AppText variant="title" weight="bold">{ui("ضغط الامتحان")}</AppText>
    <AppText>{ui("جرّب توزيعًا من")}{" "}{from}{" "}{ui("حتى")}{" "}{plan.end_date}{ui(". الحساب على جهازك، ولن يتغيّر أي موعد دون حفظه.")}</AppText>
    <ExamFields exam={exam} rest={rest} onExam={setExam} onRest={setRest} disabled={blocked} />
    <MinutesSlider value={minutes} change={value => { if (!blocked) setMinutes(value); }} />
    {!result ? <AppText>{ui("راجع مدد المهام وتواريخها قبل حساب الضغط.")}</AppText> :
      !result.rows.length ? <AppText>{ui("لا توجد مهام معلّقة.")}</AppText> :
      !range.days ? <AppText accessibilityRole="alert">{range.error}</AppText> : <>
        <AppText accessibilityLiveRegion="polite">{ui("المطلوب")}{" "}{result.demand}{" "}{ui("دقيقة · المتاح")}{" "}{result.capacity}{" "}{ui("دقيقة")}</AppText>
        <AppProgressBar tone="blue" label={result.pressure == null ? ui("لا وقت متاح") : "ضغط الدراسة " + result.pressure + "%"}
          progress={Math.min(1, (result.pressure ?? 100) / 100)} />
        {result.deficit > 0 ? <AppText color="semantic.error">{ui("ينقصك")}{" "}{result.deficit}{" "}{ui("دقيقة.")}</AppText> : null}
        <AppText variant="caption">{ui("الأولوية للجاري ثم الأعلى أهمية. كل مهمة تحتاج فترة متصلة. حدّد مهمة لتغيير موعدها.")}</AppText>
        {result.rows.map(({ task, date }) => <AppButton key={task.id} disabled={blocked}
          variant={selection === task.id ? "primary" : "secondary"}
          title={task.title + " · " + (date ?? ui("لم تتّسع ضمن التوزيع"))}
          onPress={() => { select(task.id); setTarget(date ?? ""); notify(""); }} />)}
        {chosen && editable ? <>
          <AppText weight="semiBold">{chosen.title}{" "}{ui("· الموعد الحالي")}{" "}{chosen.task_date}</AppText>
          <AppButton title={ui("تأجيل إلى أول يوم متاح")} variant="secondary" disabled={blocked} onPress={() => {
            const date = days.find(d => d >= shift(chosen.task_date, 1) && moveTo(plan.tasks, chosen.id, d, days, minutes));
            setTarget(date ?? "");
            notify(date ? "" : "لا يوجد يوم لاحق يتّسع للمهمة.");
          }} />
          <AppTextInput label={ui("الموعد الجديد")} inputDirection="ltr" maxLength={10} placeholder="YYYY-MM-DD"
            value={target} disabled={blocked} onChangeText={v => { setTarget(v); notify(""); }} />
          {!payload ? <AppText>{ui("اختر يومًا آخر داخل الخطة، غير مستثنى، مع وقت كافٍ وفق المواعيد الحالية.")}</AppText> : null}
          <AppButton title={ui("حفظ الموعد")} disabled={offline || blocked || !payload} loading={update.isPending}
            onPress={() => void save()} />
        </> : null}
      </>}
    {notice ? <AppText accessibilityLiveRegion="polite">{notice}</AppText> : null}
  </AppCard>;
}
