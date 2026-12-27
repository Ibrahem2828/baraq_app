import { ui } from "../../config/language";
import React from "react";
import {
  KeyboardTypeOptions,
  StyleProp,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

import { getDirectionalRow, getTextAlign, getWritingDirection } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import { radius, spacing } from "../../theme";
import { AppText } from "../ui";
import { FormErrorText } from "./FormErrorText";
import { FormFocusContext } from "./FormFocusContext";

type AppTextInputProps = Omit<TextInputProps, "style" | "value" | "onChangeText"> & {
  label?: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  error?: string;
  helperText?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps["autoCapitalize"];
  secureTextEntry?: boolean;
  multiline?: boolean;
  disabled?: boolean;
  required?: boolean;
  rightElement?: React.ReactNode;
  leftElement?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  inputDirection?: "ltr" | "rtl";
};

export const AppTextInput = ({
  autoCapitalize = "none",
  disabled = false,
  error,
  helperText,
  inputStyle,
  inputDirection,
  keyboardType = "default",
  label,
  leftElement,
  multiline = false,
  onFocus,
  onChangeText,
  placeholder,
  required = false,
  rightElement,
  secureTextEntry = false,
  style,
  value,
  ...rest
}: AppTextInputProps) => {
  const { colors } = useAppTheme();
  const revealField = React.useContext(FormFocusContext);
  const fieldRef = React.useRef<View>(null);
  const hasError = Boolean(error);
  const isLeftToRight = inputDirection
    ? inputDirection === "ltr"
    : secureTextEntry || ["email-address", "phone-pad", "number-pad", "decimal-pad", "numeric", "url"].includes(keyboardType);

  return (
    <View collapsable={false} ref={fieldRef} style={[{ gap: spacing.xs }, style]}>
      {label ? (
        // A direct child of the column, not a content-sized row: it spans the field's width, so a
        // multi-word Arabic label cannot wrap into a second, clipped line.
        <AppText variant="label" weight="medium">
          {label}
          {required ? (
            <AppText color="semantic.error" variant="caption" weight="bold">
              {" *"}
            </AppText>
          ) : null}
        </AppText>
      ) : null}

      {hasError ? <FormErrorText message={error} /> : null}

      <View
        style={{
          minHeight: multiline ? 112 : 52,
          flexDirection: getDirectionalRow(),
          alignItems: multiline ? "flex-start" : "center",
          gap: spacing.sm,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: hasError ? colors.semantic.error : colors.surface.border,
          backgroundColor: disabled ? colors.surface.muted : colors.surface.card,
          paddingHorizontal: spacing.lg,
          paddingVertical: multiline ? spacing.md : spacing.sm,
        }}
      >
        {leftElement}
        <TextInput
          {...rest}
          accessibilityLabel={rest.accessibilityLabel ?? label}
          accessibilityState={{ ...rest.accessibilityState, disabled }}
          autoCapitalize={autoCapitalize}
          editable={!disabled}
          keyboardType={keyboardType}
          multiline={multiline}
          onChangeText={onChangeText}
          onFocus={(event) => {
            revealField((callback) => fieldRef.current?.measureInWindow(callback));
            onFocus?.(event);
          }}
          accessibilityHint={error ? ui(error) : rest.accessibilityHint}
          placeholder={placeholder}
          placeholderTextColor={colors.text.disabled}
          secureTextEntry={secureTextEntry}
          style={[
            {
              flex: 1,
              color: colors.text.primary,
              fontSize: 16,
              lineHeight: 24,
              textAlign: isLeftToRight ? "left" : getTextAlign("auto"),
              writingDirection: isLeftToRight ? "ltr" : inputDirection ?? getWritingDirection(),
              textAlignVertical: multiline ? "top" : "center",
            },
            inputStyle,
          ]}
          value={value}
        />
        {rightElement}
      </View>

      {!hasError && helperText ? (
        <AppText color="text.muted" variant="caption">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
};
