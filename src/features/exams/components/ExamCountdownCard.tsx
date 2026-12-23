import React from "react";
import { View } from "react-native";

import { AppBadge, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { spacing } from "../../../theme";
import {
  daysRemainingLabel,
  EXAM_PHASE_LABELS,
  EXAM_PHASE_TONES,
  type ExamCountdown,
} from "../utils/examCountdown";
import type { StudentExam } from "../types";

type Props = {
  exam: ExamCountdown<StudentExam>;
  /** Heading above the exam, used by the compact Home card. */
  eyebrow?: string;
  onPress?: () => void;
};

/** One exam: title, subject, days remaining and its phase badge. */
export const ExamCountdownCard = ({ eyebrow, exam, onPress }: Props) => (
  <AppCard onPress={onPress} style={{ gap: spacing.sm }} variant="elevated">
    {eyebrow ? (
      <AppText color="text.muted" variant="caption">
        {eyebrow}
      </AppText>
    ) : null}
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
      <AppIcon color="brand.primary" name="calendar-outline" size={20} />
      <View style={{ flex: 1 }}>
        <AppText variant="title" weight="semiBold">
          {exam.title}
        </AppText>
        {exam.subject_name ? (
          <AppText color="text.secondary" variant="caption">
            {exam.subject_name}
          </AppText>
        ) : null}
      </View>
    </View>
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", flexWrap: "wrap", gap: spacing.sm }}>
      <AppText variant="h3" weight="bold">
        {daysRemainingLabel(exam.daysRemaining)}
      </AppText>
      <AppBadge label={EXAM_PHASE_LABELS[exam.phase]} tone={EXAM_PHASE_TONES[exam.phase]} />
      <AppText color="text.muted" style={{ writingDirection: "ltr" }} variant="caption">
        {exam.exam_date}
      </AppText>
    </View>
  </AppCard>
);
