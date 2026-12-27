import { ui } from "../../config/language";
import React from "react";
import { StyleProp, TextStyle } from "react-native";

import { AppText } from "../ui";

type FormErrorTextProps = {
  message?: string;
  style?: StyleProp<TextStyle>;
};

export const FormErrorText = ({ message, style }: FormErrorTextProps) => {
  if (!message) {
    return null;
  }

  return (
    <AppText accessibilityLiveRegion="polite" accessibilityRole="alert" color="semantic.error" style={style} variant="caption" weight="medium">
      {ui(message)}
    </AppText>
  );
};
