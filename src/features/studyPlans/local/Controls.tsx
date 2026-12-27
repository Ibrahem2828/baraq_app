import { ui } from "../../../config/language";
import React, { useEffect, useRef, useState } from "react";
import { AppState, View } from "react-native";
import { AppButton, AppCard, AppProgressBar, AppText } from "../../../components/ui";
import { AppTextInput } from "../../../components/forms";
import { getDirectionalAlignSelf, getIsRTL } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { spacing } from "../../../theme";
import { localDay, remaining, slider } from "./schedule";

export function useToday() {
  const [day, setDay] = useState(() => localDay());
  useEffect(() => {
    const refresh = () => setDay(localDay());
    const sub = AppState.addEventListener("change", refresh);
    const interval = setInterval(refresh, 30000);
    return () => { clearInterval(interval); sub.remove(); };
  }, []);
  return day;
}

type Dates = {
  exam: string; rest: string; onExam: (v: string) => void; onRest: (v: string) => void; disabled?: boolean;
};
export function ExamFields({ exam, rest, onExam, onRest, disabled }: Dates) {
  return <>
    <AppTextInput label={ui("تاريخ الامتحان (اختياري)")} placeholder="YYYY-MM-DD" inputDirection="ltr"
      maxLength={10} disabled={disabled} value={exam} onChangeText={onExam} />
    <AppTextInput label={ui("أيام الراحة (اختياري)")} placeholder="YYYY-MM-DD, YYYY-MM-DD" inputDirection="ltr"
      multiline maxLength={720} disabled={disabled} value={rest} onChangeText={onRest} />
    <AppText variant="caption">{ui("افصل التواريخ بفواصل. تنتهي الدراسة قبل يوم الامتحان.")}</AppText>
  </>;
}

export function MinutesSlider({ value, change }: { value: number; change: (v: number) => void }) {
  const { colors } = useAppTheme();
  const isRTL = getIsRTL();
  const width = useRef(0);
  const update = (x: number) => { if (width.current) change(slider(x / width.current, isRTL)); };
  return <View style={{ gap: spacing.xs }}>
    <AppText weight="semiBold">{ui("الوقت المتاح يوميًا ·")}{" "}{value}{" "}{ui("دقيقة")}</AppText>
    <View accessible accessibilityRole="adjustable" accessibilityLabel={ui("دقائق الدراسة اليومية")}
      accessibilityValue={{ min: 15, max: 720, now: value }}
      accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
      onAccessibilityAction={e => change(Math.max(15, Math.min(720, value + (e.nativeEvent.actionName === "increment" ? 5 : -5))))}
      onLayout={event => { width.current = event.nativeEvent.layout.width; }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={e => update(e.nativeEvent.locationX)}
      onResponderMove={e => update(e.nativeEvent.locationX)}
      style={{ minHeight: 48, justifyContent: "center", direction: "ltr" }}>
      <View pointerEvents="none" style={{ height: 6, borderRadius: 3, backgroundColor: colors.surface.border }}>
        {/* The track stays LTR for physical drag math, so the fill anchors to the start edge of the writing direction. */}
        <View style={{ height: 6, borderRadius: 3, alignSelf: getDirectionalAlignSelf(isRTL),
          width: `${100 * (value - 15) / 705}%`, backgroundColor: colors.brand.primary }} />
        <View style={{ position: "absolute", top: -7, start: `${100 * (isRTL ? 720 - value : value - 15) / 705}%`,
          marginStart: -10, height: 20, width: 20, borderRadius: 10, backgroundColor: colors.brand.primary }} />
      </View>
    </View>
  </View>;
}

export function FocusSession() {
  const [duration, setDuration] = useState(1500);
  const [left, setLeft] = useState(1500);
  const [deadline, setDeadline] = useState<number | null>(null);
  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const seconds = remaining(deadline, Date.now(), duration);
      setLeft(seconds);
      if (!seconds) setDeadline(null);
    };
    const sub = AppState.addEventListener("change", tick);
    const timer = setInterval(tick, 500);
    tick();
    return () => { clearInterval(timer); sub.remove(); };
  }, [deadline, duration]);
  const reset = (seconds: number) => { setDeadline(null); setDuration(seconds); setLeft(seconds); };
  const toggle = () => {
    if (deadline !== null) {
      setLeft(remaining(deadline, Date.now(), duration));
      setDeadline(null);
    } else if (left) setDeadline(Date.now() + left * 1000);
  };
  return <AppCard style={{ gap: spacing.md }}>
    <AppText variant="title" weight="bold">{duration === 1500 ? ui("جلسة تركيز") : ui("استراحة قصيرة")}</AppText>
    <AppText variant="h2" align="center" style={{ writingDirection: "ltr" }}>
      {String(Math.floor(left / 60)).padStart(2, "0") + ":" + String(left % 60).padStart(2, "0")}
    </AppText>
    <AppProgressBar progress={1 - left / duration} tone="blue" />
    {left ? <AppButton title={deadline !== null ? ui("إيقاف مؤقت") : left === duration ? ui("ابدأ") : ui("متابعة")} onPress={toggle} />
      : <AppText accessibilityRole="alert">{ui("انتهى الوقت. حدّث حالة المهمة بنفسك عند إنجازها.")}</AppText>}
    <AppButton variant="secondary" title={duration === 1500 ? ui("استراحة ٥ دقائق") : ui("تركيز ٢٥ دقيقة")}
      onPress={() => reset(duration === 1500 ? 300 : 1500)} />
    <AppButton variant="ghost" title={ui("إعادة ضبط")} onPress={() => reset(duration)} />
  </AppCard>;
}
