import React from "react";
import { PressableProps, StyleProp, View, ViewStyle } from "react-native";

import { PressableScale } from "../animated";
import { getDirectionalRow } from "../../config/rtl";
import { controls, spacing } from "../../theme";
import { AppIcon, type AppIconName } from "./AppIcon";
import { AppText } from "./AppText";

type AppListRowProps = Omit<PressableProps, "style"> & {
  label: string;
  description?: string;
  icon?: AppIconName;
  iconColor?: string;
  tone?: "default" | "danger";
  showChevron?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** A single tappable settings/menu row: leading icon, label (+ optional description), trailing chevron. */
export const AppListRow = ({
  description,
  icon,
  iconColor = "text.secondary",
  label,
  showChevron = true,
  style,
  tone = "default",
  ...rest
}: AppListRowProps) => (
  <PressableScale
    accessibilityRole="button"
    scaleTo={0.99}
    {...rest}
    style={({ pressed }) => [
      {
        flexDirection: getDirectionalRow(),
        alignItems: "center",
        gap: spacing.md,
        minHeight: controls.target,
        paddingVertical: spacing.sm,
        opacity: pressed ? 0.85 : 1,
      },
      style,
    ]}
  >
    {icon ? <AppIcon color={tone === "danger" ? "semantic.error" : iconColor} name={icon} size={20} /> : null}
    <View style={{ flex: 1, gap: 2 }}>
      <AppText color={tone === "danger" ? "semantic.error" : "text.primary"} variant="body" weight="medium">
        {label}
      </AppText>
      {description ? (
        <AppText color="text.secondary" variant="caption">
          {description}
        </AppText>
      ) : null}
    </View>
    {showChevron && tone !== "danger" ? (
      <AppIcon color="text.muted" name="chevron-back" size={18} />
    ) : null}
  </PressableScale>
);
