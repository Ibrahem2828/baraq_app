import React from "react";
import { StyleProp, Text, TextProps, TextStyle } from "react-native";

import { getTextAlign, getWritingDirection } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import {
  FontWeightKey,
  TextVariantName,
  fontFamilies,
  fontWeights,
  textVariants,
} from "../../theme";

const fontFamilyByWeight: Record<FontWeightKey, string> = {
  regular: fontFamilies.regular,
  medium: fontFamilies.medium,
  semiBold: fontFamilies.semiBold,
  bold: fontFamilies.bold,
};

type AppTextProps = TextProps & {
  variant?: TextVariantName;
  color?: string;
  align?: "auto" | "center" | "left" | "right";
  weight?: FontWeightKey;
  style?: StyleProp<TextStyle>;
};

export const AppText = ({
  align = "auto",
  color,
  style,
  variant = "body",
  weight,
  ...rest
}: AppTextProps) => {
  const { resolveColor } = useAppTheme();
  const variantStyle = textVariants[variant];
  const resolvedWeight = weight ? fontWeights[weight] : variantStyle.fontWeight;
  const resolvedFamily = weight ? fontFamilyByWeight[weight] : variantStyle.fontFamily;

  return (
    <Text
      {...rest}
      style={[
        {
          color: resolveColor(color ?? variantStyle.colorToken),
          textAlign: getTextAlign(align),
          writingDirection: getWritingDirection(),
          fontSize: variantStyle.fontSize,
          lineHeight: variantStyle.lineHeight,
          fontWeight: resolvedWeight,
          fontFamily: resolvedFamily,
          letterSpacing: variantStyle.letterSpacing,
        },
        style,
      ]}
    />
  );
};
