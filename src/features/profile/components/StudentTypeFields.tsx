import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { ChipChoiceField } from "../../../components/forms";
import { AppText } from "../../../components/ui";
import { spacing } from "../../../theme";
import type { EducationStage } from "../types";
import {
  availableStudentTypes,
  STUDENT_TYPE_LABELS,
  studyYearLabel,
  studyYearsFor,
  type StudentType,
} from "../utils/studentType";

type Props = {
  stages: readonly EducationStage[];
  studentType: StudentType;
  /** Selected study year of a faculty student. */
  studyYear?: number;
  onTypeChange: (type: StudentType) => void;
  onYearChange: (year: number) => void;
  yearError?: string;
};

/** Segmented "school / medicine / pharmacy / dentistry" choice and, for a faculty, the study-year picker. */
export const StudentTypeFields = ({ onTypeChange, onYearChange, stages, studentType, studyYear, yearError }: Props) => {
  const types = availableStudentTypes(stages);
  const years = studentType === "school" ? [] : studyYearsFor(stages, studentType);

  return (
    <View style={{ gap: spacing.lg }}>
      {types.length > 1 ? (
        <ChipChoiceField
          isSelected={(value) => value === studentType}
          label={ui("نوع المسار الدراسي")}
          onPress={(value) => onTypeChange(value)}
          options={types.map((value) => ({ label: STUDENT_TYPE_LABELS[value], value }))}
        />
      ) : null}
      {studentType !== "school" ? (
        <View style={{ gap: spacing.xs }}>
          <ChipChoiceField
            isSelected={(value) => Number(value) === studyYear}
            label={ui("السنة الدراسية")}
            onPress={(value) => onYearChange(Number(value))}
            options={years.map(({ year }) => ({ label: studyYearLabel(year), value: String(year) }))}
          />
          {yearError ? (
            <AppText accessibilityRole="alert" color="semantic.error" variant="bodySmall">
              {yearError}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </View>
  );
};
