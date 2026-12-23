import React from "react";

import { AppCard, AppDivider, AppListRow } from "../../../components/ui";
import { spacing } from "../../../theme";
import { BaraqSectionHeader } from "../../../design/components";
import { NextExamCard } from "../../exams/components/NextExamCard";

type Props = {
  onOpenExams: () => void;
  onOpenReference: () => void;
  /** Flashcard review lives with the summaries; hidden when that feature is off. */
  onOpenReview?: () => void;
};

/** Home block for health-faculty students: next exam countdown and study tools. */
export const HealthStudySection = ({ onOpenExams, onOpenReference, onOpenReview }: Props) => (
  <>
    <NextExamCard onPress={onOpenExams} />
    <AppCard style={{ gap: spacing.xs }} variant="elevated">
      <BaraqSectionHeader showThread={false} title="أدوات الدراسة" />
      <AppListRow icon="calendar-outline" label="امتحاناتي" description="العدّ التنازلي ومراحل المراجعة" onPress={onOpenExams} />
      <AppDivider inset={spacing.xs} />
      <AppListRow icon="medkit-outline" label="المرجع الدراسي" description="مصطلحات وفئات أدوية للمراجعة" onPress={onOpenReference} />
      {onOpenReview ? (
        <>
          <AppDivider inset={spacing.xs} />
          <AppListRow icon="albums-outline" label="مراجعة البطاقات" description="بطاقات المراجعة من ملخصاتك" onPress={onOpenReview} />
        </>
      ) : null}
    </AppCard>
  </>
);
