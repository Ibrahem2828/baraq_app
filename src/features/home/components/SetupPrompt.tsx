import React from "react";

import { AppButton, AppText } from "../../../components/ui";
import { SectionCard } from "./SectionCard";

type Props = { missingSubjects: boolean; onPress: () => void };

export const SetupPrompt = ({ missingSubjects, onPress }: Props) => (
  <SectionCard>
    <AppText variant="title" weight="semiBold">
      {missingSubjects ? "اختر موادك" : "أكمل ملفك الدراسي"}
    </AppText>
    <AppText color="text.secondary" variant="bodySmall">
      {missingSubjects
        ? "نحتاج موادك لنربط بها الخطط والاختبارات."
        : "إكمال الملف اختياري، لكنه يجعل الخطط أدق."}
    </AppText>
    <AppButton
      fullWidth
      onPress={onPress}
      size="sm"
      title={missingSubjects ? "اختيار المواد" : "إكمال الملف"}
      variant="secondary"
    />
  </SectionCard>
);
