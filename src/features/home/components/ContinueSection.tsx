import React from "react";
import { View } from "react-native";

import { AppButton, AppText } from "../../../components/ui";
import { BaraqSectionHeader } from "../../../design/components";
import { spacing } from "../../../theme";
import type { AIJobTaskType } from "../../aiJobs/types";
import { SectionCard } from "./SectionCard";

const aiJobLabels: Partial<Record<AIJobTaskType, string>> = {
  fahes_generate_quiz: "جارٍ إنشاء اختبارك",
  khota_generate_plan: "جارٍ إنشاء خطتك الدراسية",
  rasheed_recommendations: "جارٍ تحضير نصائح رشيد",
  kholasa_generate_summary: "جارٍ إعداد ملخّصك",
  kholasa_summary: "جارٍ إعداد ملخّصك",
};

type Props = {
  attempt?: { title: string; onContinue: () => void };
  job?: { taskType: AIJobTaskType; onOpen: () => void };
};

export const ContinueSection = ({ attempt, job }: Props) => (
  <View style={{ gap: spacing.md }}>
    <BaraqSectionHeader showThread={false} title="تابع" />
    {attempt ? (
      <SectionCard>
        <AppText variant="title" weight="semiBold">
          {attempt.title}
        </AppText>
        <AppText color="text.secondary" variant="bodySmall">
          اختبار لم تنهِه بعد.
        </AppText>
        <AppButton fullWidth onPress={attempt.onContinue} size="sm" title="متابعة الاختبار" />
      </SectionCard>
    ) : null}
    {job ? (
      <SectionCard>
        <AppText variant="title" weight="semiBold">
          {aiJobLabels[job.taskType] ?? "جارٍ تجهيز طلبك"}
        </AppText>
        <AppButton fullWidth onPress={job.onOpen} size="sm" title="عرض التقدم" variant="secondary" />
      </SectionCard>
    ) : null}
  </View>
);
