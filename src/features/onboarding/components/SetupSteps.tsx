import { ui } from "../../../config/language";
import React, { useState } from "react";
import { View } from "react-native";
import { AppButton, AppCard, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import { useUpdateStudentProfileMutation } from "../../profile/api/profileQueries";

export function SetupSteps({ step }: { step: 1 | 2 | 3 | 4 }) {
  return (
    <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm, justifyContent: "space-between" }}>
      {["المسار", "المواد", "الأهداف", "جاهز"].map((name, i) => (
        <AppText key={name} accessibilityState={{ selected: step === i + 1 }}
          color={step === i + 1 ? "brand.primary" : "text.muted"} variant="bodySmall" weight="semiBold">
          {i + 1}. {ui(name)}
        </AppText>
      ))}
    </View>
  );
}

type GoalProps = { initial?: string; back: () => void; finish: () => void };
export function SetupGoal({ initial, back, finish }: GoalProps) {
  const [goal, select] = useState(initial || "");
  const [ready, setReady] = useState(false);
  const save = useUpdateStudentProfileMutation();
  const options = ["تلخيص المحاضرات الطويلة", "التدرّب على أسئلة الاختبارات", "بناء خطة دراسة منظّمة"];
  if (initial && !options.includes(initial)) options.unshift(initial);
  return (
    <View style={{ gap: spacing["2xl"] }}>
      <SetupSteps step={ready ? 4 : 3} />
      {ready ? <AppCard style={{ gap: spacing.lg }}>
        <AppText weight="bold" variant="h2">{ui("جاهز للبدء!")}</AppText>
        <AppText color="text.muted">{ui("يمكنك الآن إنشاء مشروعك الدراسي الأول.")}</AppText>
        <AppButton title={ui("الدخول إلى الرئيسية")} onPress={finish} />
      </AppCard> : <>
        <AppText weight="bold" variant="h2">{ui("هدفك الأساسي")}</AppText>
        <AppText color="text.muted">{ui("اختياري، يمكنك تخطي هذه الخطوة.")}</AppText>
        {options.map(option => (
          <AppButton key={option} disabled={save.isPending} title={option}
            accessibilityState={{ selected: goal === option }}
            variant={goal === option ? "outline" : "secondary"} onPress={() => select(option)} />
        ))}
        {save.isError && <AppText accessibilityRole="alert" color="semantic.error">{save.error.message}</AppText>}
        <AppButton title={ui("إنهاء")} disabled={!goal || save.isPending} loading={save.isPending}
          onPress={() => {
            if (goal === initial) setReady(true);
            else save.mutate({ study_goal: goal }, { onSuccess: () => setReady(true) });
          }} />
        <AppButton title={ui("تخطي")} disabled={save.isPending} variant="ghost" onPress={() => setReady(true)} />
        <AppButton title={ui("تعديل المواد")} disabled={save.isPending} variant="ghost" onPress={back} />
      </>}
    </View>
  );
}
