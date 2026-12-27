import { ui } from "../../../../config/language";
import dayjs from "dayjs";
import React from "react";
import { Controller, type Control, type FieldErrors } from "react-hook-form";
import { View } from "react-native";

import { AppTextInput } from "../../../../components/forms";
import { AppChip } from "../../../../components/ui";
import { getDirectionalRow } from "../../../../config/rtl";
import { spacing } from "../../../../theme";
import { formatApiDate, formatDisplayDate, isValidApiDate } from "../../../../utils/dates";
import { normalizeDigits } from "../../../../utils/digits";
import type { StudyPlanCreateFormValues } from "../../forms/studyPlanCreateForm";

// Typing two dates is the slow part of this form; most plans are one of these.
const durationShortcuts = [
  { label: "أسبوع", days: 7 },
  { label: "أسبوعان", days: 14 },
  { label: "شهر", days: 30 },
];

type Props = {
  control: Control<StudyPlanCreateFormValues>;
  errors: FieldErrors<StudyPlanCreateFormValues>;
  /** Current start date, read when a shortcut is tapped. */
  getStartDate: () => string;
  onPickEnd: (isoDate: string) => void;
};

const dateHelper = (value: string) =>
  isValidApiDate(value) ? formatDisplayDate(value) : "الصيغة: 2026-12-20";

export const PlanDateRange = ({ control, errors, getStartDate, onPickEnd }: Props) => (
  <View style={{ gap: spacing.md }}>
    <Controller
      control={control}
      name="start_date"
      render={({ field: { onBlur, onChange, value } }) => (
        <AppTextInput
          error={errors.start_date?.message}
          helperText={dateHelper(value)}
          label={ui("تاريخ البداية")}
          onBlur={onBlur}
          onChangeText={(text) => onChange(normalizeDigits(text))}
          placeholder="YYYY-MM-DD"
          required
          value={value}
        />
      )}
    />
    <Controller
      control={control}
      name="end_date"
      render={({ field: { onBlur, onChange, value } }) => (
        <AppTextInput
          error={errors.end_date?.message}
          helperText={dateHelper(value)}
          label={ui("تاريخ النهاية")}
          onBlur={onBlur}
          onChangeText={(text) => onChange(normalizeDigits(text))}
          placeholder="YYYY-MM-DD"
          required
          value={value}
        />
      )}
    />
    <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
      {durationShortcuts.map((shortcut) => (
        <AppChip
          key={shortcut.days}
          label={shortcut.label}
          onPress={() => {
            const start = getStartDate();
            if (isValidApiDate(start)) {
              onPickEnd(formatApiDate(dayjs(start).add(shortcut.days, "day")));
            }
          }}
        />
      ))}
    </View>
  </View>
);
