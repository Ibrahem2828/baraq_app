import { ui } from "../../../config/language";
import React from "react";
import { View } from "react-native";

import { AppButton, AppCard, AppIcon, AppText } from "../../../components/ui";
import { getDirectionalRow } from "../../../config/rtl";
import { useAppTheme } from "../../../hooks/useAppTheme";
import { radius, spacing, withOpacity } from "../../../theme";
import type { StudentSource } from "../types";
import { SourceFileMeta } from "./SourceFileMeta";
import { SourceStatusBadge } from "./SourceStatusBadge";
import { getSourceTypeVisual, SourceTypeBadge } from "./SourceTypeBadge";

type Props = {
  source: StudentSource;
  onPress: () => void;
};

export const SourceCard = ({ onPress, source }: Props) => {
  const { resolveColor } = useAppTheme();
  const visual = getSourceTypeVisual(source.source_type);
  const accentColor = resolveColor(visual.color);

  return (
    <AppCard onPress={onPress} style={{ gap: spacing.md }} variant="elevated">
      <View
        style={{
          flexDirection: getDirectionalRow(),
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: spacing.md,
        }}
      >
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "flex-start", gap: spacing.md, flex: 1 }}>
          <View
            style={{
              width: 44,
              height: 44,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.lg,
              backgroundColor: withOpacity(accentColor, 14),
            }}
          >
            <AppIcon color={visual.color} name={visual.icon} size={20} />
          </View>
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="title" weight="bold">
              {source.title}
            </AppText>
            {source.description ? (
              <AppText color="text.secondary" numberOfLines={2} variant="bodySmall">
                {source.description}
              </AppText>
            ) : null}
          </View>
        </View>

        <View style={{ gap: spacing.xs, alignItems: "flex-start" }}>
          <SourceTypeBadge type={source.source_type} />
          <SourceStatusBadge status={source.status} />
        </View>
      </View>

      <SourceFileMeta compact source={source} />

      <AppButton
        fullWidth
        onPress={onPress}
        rightIcon={<AppIcon color="text.primary" name="chevron-back" size={16} />}
        size="sm"
        title={ui("فتح المصدر")}
        variant="secondary"
      />
    </AppCard>
  );
};
