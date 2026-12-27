import { ui } from "../../../../config/language";
import React from "react";

import { ChipGroup, FormSection } from "../../../../components/forms";
import { AppButton, AppChip } from "../../../../components/ui";
import { FieldError } from "./FieldError";
import { chipSize } from "./SingleChoiceChips";

type Props = {
  subjects: { subject: { id: number; name: string } }[];
  value: number | null;
  onChange: (id: number) => void;
  onPickSubjects: () => void;
  error?: string;
};

export const SubjectPicker = ({ error, onChange, onPickSubjects, subjects, value }: Props) => (
  <FormSection title={ui("المادة")}>
    {subjects.length === 0 ? (
      <AppButton onPress={onPickSubjects} title={ui("اختر موادك أولًا")} variant="secondary" />
    ) : (
      <ChipGroup>
        {subjects.map((item) => (
          <AppChip
            key={item.subject.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: value === item.subject.id }}
            label={item.subject.name}
            onPress={() => onChange(item.subject.id)}
            selected={value === item.subject.id}
            style={chipSize}
          />
        ))}
      </ChipGroup>
    )}
    <FieldError message={error} />
  </FormSection>
);
