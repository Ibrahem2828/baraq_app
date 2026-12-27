import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { fontFamilies } from "../../theme/typography";
import { stitchTokens } from "../stitch-tokens";

type StitchButtonProps = {
  label: string;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityHint?: string;
};

/** A staged action: the caller supplies localized text and chooses adoption. */
export function StitchButton({
  label,
  onPress,
  disabled = false,
  accessibilityHint,
}: StitchButtonProps) {
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled ? styles.disabled : styles.primary]}
    >
      <Text style={[styles.label, disabled ? styles.disabledText : styles.primaryText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const { colors, minimumTouchTarget, radius, spacing } = stitchTokens;
const styles = StyleSheet.create({
  button: {
    minHeight: minimumTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.default,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  primary: { backgroundColor: colors.primary },
  disabled: { backgroundColor: colors.surfaceRaised },
  label: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
  },
  primaryText: { color: colors.onPrimary },
  disabledText: { color: colors.muted },
});
