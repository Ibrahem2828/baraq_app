import React from "react";
import { Pressable, View } from "react-native";

import { AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing } from "../../../theme";
import type { UserSubject } from "../types";

type Props = {
  subjects: UserSubject[];
  selectedId: number;
  onSelect: (subject: UserSubject) => void;
};

/** The student's own subjects as selectable rows (stage and grade shown under the name). */
export const SubjectPickerList = ({ onSelect, selectedId, subjects }: Props) => {
  const { colors } = useAppTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      {subjects.map((userSubject) => {
        const isSelected = userSubject.subject.id === selectedId;

        return (
          <Pressable
            accessibilityRole="button"
            key={userSubject.id ?? `subject-${userSubject.subject.id}`}
            onPress={() => onSelect(userSubject)}
            style={({ pressed }) => [
              {
                flexDirection: getDirectionalRow(),
                alignItems: "center",
                gap: spacing.sm,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: isSelected ? colors.brand.primary : colors.surface.border,
                backgroundColor: colors.surface.card,
                padding: spacing.lg,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <AppIcon
              color={isSelected ? "brand.primary" : "text.muted"}
              name={isSelected ? "checkmark-circle" : "ellipse-outline"}
              size={20}
            />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <AppText variant="title" weight="semiBold">
                {userSubject.subject.name}
              </AppText>
              <AppText color="text.secondary" variant="caption">
                {userSubject.subject.education_stage_name}
                {userSubject.subject.grade_level ? ` - ${userSubject.subject.grade_level}` : ""}
              </AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};
