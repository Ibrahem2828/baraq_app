import { ui } from "../../../config/language";
import React from "react";

import { AppButton, AppText } from "../../../components/ui";
import { SectionCard } from "./SectionCard";

type Props = { missingSubjects: boolean; onPress: () => void };

export const SetupPrompt = ({ missingSubjects, onPress }: Props) => (
  <SectionCard>
    <AppText variant="title" weight="semiBold">
      {missingSubjects ? ui("اختر موادك") : ui("أكمل ملفك الدراسي")}
    </AppText>
    <AppText color="text.secondary" variant="bodySmall">
      {missingSubjects
        ? ui("نحتاج موادك لنربط بها الخطط والاختبارات.")
        : ui("إكمال الملف اختياري، لكنه يجعل الخطط أدق.")}
    </AppText>
    <AppButton
      fullWidth
      onPress={onPress}
      size="sm"
      title={missingSubjects ? ui("اختيار المواد") : ui("إكمال الملف")}
      variant="secondary"
    />
  </SectionCard>
);
