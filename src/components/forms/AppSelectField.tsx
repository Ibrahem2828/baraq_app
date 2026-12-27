import { ui } from "../../config/language";
import React from "react";
import { PressableProps, StyleProp, View, ViewStyle } from "react-native";

import { PressableScale } from "../animated";
import { getDirectionalRow } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, spacing } from "../../theme";
import { AppText } from "../ui";
import { FormErrorText } from "./FormErrorText";

type AppSelectFieldProps = Omit<PressableProps, "style"> & {
  label?: string;
  value?: string;
  placeholder?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

export const AppSelectField = ({
  disabled = false,
  error,
  helperText,
  label,
  leftElement,
  placeholder = "اختر قيمة",
  required = false,
  rightElement,
  style,
  value,
  ...rest
}: AppSelectFieldProps) => {
  const { colors } = useAppTheme();

  return (
    <View style={[{ gap: spacing.xs }, style]}>
      {label ? (
        <View style={{ flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.xs }}>
          <AppText variant="label" weight="medium">
            {label}
          </AppText>
          {required ? (
            <AppText color="semantic.error" variant="caption" weight="bold">
              *
            </AppText>
          ) : null}
        </View>
      ) : null}

      <PressableScale
        accessibilityRole="button"
        disabled={disabled}
        scaleTo={0.99}
        {...rest}
        accessibilityLabel={rest.accessibilityLabel ?? label}
        style={({ pressed }) => [
          {
            minHeight: 52,
            flexDirection: getDirectionalRow(),
            alignItems: "center",
            justifyContent: "space-between",
            gap: spacing.sm,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: error ? colors.semantic.error : colors.surface.border,
            backgroundColor: disabled ? colors.surface.muted : colors.surface.card,
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            opacity: pressed && !disabled ? 0.94 : 1,
          },
        ]}
      >
        <View style={{ flex: 1, flexDirection: getDirectionalRow(), alignItems: "center", gap: spacing.sm }}>
          {leftElement}
          <AppText color={value ? "text.primary" : "text.muted"} variant="body">
            {value || placeholder}
          </AppText>
        </View>
        {rightElement ?? (
          <AppText color="text.secondary" variant="caption" weight="medium">{ui("اختيار")}</AppText>
        )}
      </PressableScale>

      {error ? (
        <FormErrorText message={error} />
      ) : helperText ? (
        <AppText color="text.muted" variant="caption">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
};
