import { ui } from "../../../../config/language";
import React from "react";

import { FormSection } from "../../../../components/forms";
import type { TaskFormValues, validateTask } from "../../utils/taskPayload";
import { FieldError } from "./FieldError";
import { SingleChoiceChips } from "./SingleChoiceChips";
import { dailyChoices, planLengths, sessionChoices } from "./taskFormOptions";

type Props = {
  values: TaskFormValues;
  errors: ReturnType<typeof validateTask>;
  onPatch: (change: Partial<TaskFormValues>) => void;
};

export const KhotaFields = ({ errors, onPatch, values }: Props) => (
  <>
    <FormSection title={ui("مدة الخطة")}>
      <SingleChoiceChips
        onChange={(planDays) => onPatch({ planDays })}
        options={planLengths}
        value={values.planDays}
      />
    </FormSection>
    <FormSection title={ui("وقتك اليومي (دقيقة)")}>
      <SingleChoiceChips
        onChange={(dailyMinutes) => onPatch({ dailyMinutes })}
        options={dailyChoices}
        value={values.dailyMinutes}
      />
      <FieldError message={errors.dailyMinutes} />
    </FormSection>
    <FormSection title={ui("مدة الجلسة الواحدة (دقيقة)")}>
      <SingleChoiceChips
        onChange={(sessionMinutes) => onPatch({ sessionMinutes })}
        options={sessionChoices}
        value={values.sessionMinutes}
      />
      <FieldError message={errors.sessionMinutes} />
    </FormSection>
  </>
);
