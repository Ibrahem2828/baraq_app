import React from "react";
import { StyleProp, Text, TextProps, TextStyle } from "react-native";

import { getTextAlign, getWritingDirection } from "../../config/rtl";
import { useAppTheme } from "../../hooks/useAppTheme";
import {
  FontWeightKey,
  TextVariantName,
  fontFamilies,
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
          fontVariant: ["tabular-nums"],
          // The weight is carried by the font family (one bundled file per weight); a numeric
          // fontWeight on top of it makes Android synthesise bold or pick another face.
          fontWeight: "normal",
          fontFamily: resolvedFamily,
          // Arabic is a joined script: on Android an explicit letterSpacing (even 0) makes React
          // Native wrap the text in a spacing span, which can mis-measure it and clip the last
          // word of a content-sized label. Only set it when a variant really needs spacing.
          ...(variantStyle.letterSpacing ? { letterSpacing: variantStyle.letterSpacing } : null),
        },
        style,
      ]}
    />
  );
};
