import { ui } from "../../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppIcon, AppProgressBar, AppText } from "../../../../components/ui";
import { getDirectionalRow } from "../../../../config/rtl";
import { spacing } from "../../../../theme";

type Props = {
  title: string;
  index: number;
  total: number;
  remainingSeconds: number | null;
};

const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const QuizSolveHeader = ({ index, remainingSeconds, title, total }: Props) => (
  <View style={{ gap: spacing.sm }}>
    <AppText variant="h2" weight="bold">
      {title}
    </AppText>
    <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
      <AppIcon color="text.secondary" name="list-outline" size={14} />
      <AppText color="text.secondary" variant="body">{ui("السؤال")}{" "}{index + 1}{" "}{ui("من")}{" "}{total}
      </AppText>
    </View>
    <AppProgressBar progress={total > 0 ? (index + 1) / total : 0} tone="blue" />
    {remainingSeconds !== null ? (
      <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
        <AppIcon color="brand.red" name="time-outline" size={14} />
        <AppText color="brand.red" variant="bodySmall" weight="semiBold">{ui("الوقت المتبقي:")}{" "}{formatClock(remainingSeconds)}
        </AppText>
      </View>
    ) : null}
  </View>
);
