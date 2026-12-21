import React from "react";

import { AppTextInput, ChipGroup, FormSection } from "../../../../components/forms";
import { AppChip } from "../../../../components/ui";
import {
  TASK_LIMITS,
  type QuestionTypeChoice,
  type TaskFormValues,
  type validateTask,
} from "../../utils/taskPayload";
import { FieldError } from "./FieldError";
import { SingleChoiceChips, chipSize } from "./SingleChoiceChips";
import { difficultyChoices, questionTypeLabels } from "./taskFormOptions";

type Props = {
  values: TaskFormValues;
  errors: ReturnType<typeof validateTask>;
  onPatch: (change: Partial<TaskFormValues>) => void;
  onToggleQuestionType: (type: QuestionTypeChoice) => void;
};

export const FahesFields = ({ errors, onPatch, onToggleQuestionType, values }: Props) => (
  <>
    <FormSection title="عدد الأسئلة">
      <AppTextInput
        error={errors.questionCount}
        helperText={`بين ${TASK_LIMITS.questionCount.min} و${TASK_LIMITS.questionCount.max}`}
        keyboardType="number-pad"
        maxLength={2}
        onChangeText={(next) => onPatch({ questionCount: next })}
        value={values.questionCount}
      />
    </FormSection>
    <FormSection title="نوع الأسئلة">
      <ChipGroup>
        {questionTypeLabels.map((item) => {
          const on = values.questionTypes.includes(item.value);
          return (
            <AppChip
              key={item.value}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              label={item.label}
              onPress={() => onToggleQuestionType(item.value)}
              selected={on}
              style={chipSize}
            />
          );
        })}
      </ChipGroup>
      <FieldError message={errors.questionTypes} />
    </FormSection>
    <FormSection title="مستوى الصعوبة">
      <SingleChoiceChips
        onChange={(difficulty) => onPatch({ difficulty })}
        options={difficultyChoices}
        value={values.difficulty}
      />
    </FormSection>
    <AppTextInput
      error={errors.topic}
      helperText="اختياري. مثال: الفصل الثالث فقط"
      label="موضوع محدد"
      maxLength={TASK_LIMITS.topic}
      onChangeText={(next) => onPatch({ topic: next })}
      value={values.topic}
    />
  </>
);
