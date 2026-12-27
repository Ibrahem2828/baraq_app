import { ui } from "../../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppChip, AppIcon, AppText } from "../../../../components/ui";
import { getDirectionalRow } from "../../../../config/rtl";
import { spacing } from "../../../../theme";
import type { DifficultyLevel } from "../../types";

const difficultyOptions: {
  label: string;
  value: DifficultyLevel;
  icon: React.ComponentProps<typeof AppIcon>["name"];
}[] = [
  { label: "سهل", value: "easy", icon: "leaf-outline" },
  { label: "متوسط", value: "medium", icon: "speedometer-outline" },
  { label: "صعب", value: "hard", icon: "flash-outline" },
];

type Props = {
  value: DifficultyLevel;
  onChange: (value: DifficultyLevel) => void;
  error?: string;
};

export const DifficultyField = ({ error, onChange, value }: Props) => (
  <View style={{ gap: spacing.sm }}>
    <AppText variant="label" weight="medium">{ui("مستوى الصعوبة")}</AppText>
    <View style={{ flexDirection: getDirectionalRow(), flexWrap: "wrap", gap: spacing.sm }}>
      {difficultyOptions.map((option) => (
        <AppChip
          key={option.value}
          label={option.label}
          leftIcon={
            <AppIcon
              color={value === option.value ? "brand.primary" : "text.secondary"}
              name={option.icon}
              size={14}
            />
          }
          onPress={() => onChange(option.value)}
          selected={value === option.value}
        />
      ))}
    </View>
    {error ? (
      <AppText color="semantic.error" variant="caption">
        {error}
      </AppText>
    ) : null}
  </View>
);
