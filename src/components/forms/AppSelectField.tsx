import React from "react";
import { Pressable, PressableProps, StyleProp, View, ViewStyle } from "react-native";

import { getDirectionalRow } from "../../config/rtl";
import { colors, radius, spacing } from "../../theme";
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
}: AppSelectFieldProps) => (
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

    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      {...rest}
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
          opacity: pressed && !disabled ? 0.9 : 1,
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
        <AppText color="text.secondary" variant="caption" weight="medium">
          اختيار
        </AppText>
      )}
    </Pressable>

    {error ? (
      <FormErrorText message={error} />
    ) : helperText ? (
      <AppText color="text.muted" variant="caption">
        {helperText}
      </AppText>
    ) : null}
  </View>
);
